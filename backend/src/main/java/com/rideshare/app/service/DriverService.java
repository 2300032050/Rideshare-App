package com.rideshare.app.service;

import com.rideshare.app.exception.ResourceNotFoundException;
import com.rideshare.app.model.*;
import com.rideshare.app.payload.*;
import com.rideshare.app.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DriverService {

    private final DriverRepository driverRepository;
    private final UserRepository userRepository;
    private final RideRepository rideRepository;
    private final PaymentRepository paymentRepository;
    private final RatingRepository ratingRepository;

    public DriverService(DriverRepository driverRepository, UserRepository userRepository,
                         RideRepository rideRepository, PaymentRepository paymentRepository,
                         RatingRepository ratingRepository) {
        this.driverRepository = driverRepository;
        this.userRepository = userRepository;
        this.rideRepository = rideRepository;
        this.paymentRepository = paymentRepository;
        this.ratingRepository = ratingRepository;
    }

    @Transactional
    public Driver uploadLicenseDetails(String email, DriverLicenseUpload request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Driver driver = driverRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Driver", "userId", user.getId()));

        driver.setLicenseNumber(request.getLicenseNumber());
        driver.setVehicleType(request.getVehicleType());
        driver.setVehicleNumber(request.getVehicleNumber());
        driver.setStatus(DriverStatus.PENDING); // Resets status to PENDING for admin approval

        return driverRepository.save(driver);
    }

    public List<Ride> getActiveRideRequests() {
        return rideRepository.findByStatus(RideStatus.REQUESTED);
    }

    @Transactional
    public Ride acceptRide(String email, Long rideId) {
        User driverUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Driver driver = driverRepository.findByUser(driverUser)
                .orElseThrow(() -> new ResourceNotFoundException("Driver", "userId", driverUser.getId()));

        if (driver.getStatus() != DriverStatus.APPROVED) {
            throw new RuntimeException("Your driver account is not approved yet!");
        }

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride", "id", rideId));

        if (ride.getStatus() != RideStatus.REQUESTED) {
            throw new RuntimeException("Ride has already been accepted or cancelled.");
        }

        ride.setDriver(driverUser);
        ride.setStatus(RideStatus.ACCEPTED);
        
        driver.setIsAvailable(false); // Occupied
        driverRepository.save(driver);

        return rideRepository.save(ride);
    }

    @Transactional
    public Ride startRide(String email, Long rideId) {
        User driverUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride", "id", rideId));

        if (!ride.getDriver().getId().equals(driverUser.getId())) {
            throw new RuntimeException("Unauthorized action! You are not the assigned driver.");
        }

        if (ride.getStatus() != RideStatus.ACCEPTED) {
            throw new RuntimeException("Ride cannot be started. Status: " + ride.getStatus());
        }

        ride.setStatus(RideStatus.STARTED);
        return rideRepository.save(ride);
    }

    @Transactional
    public Ride completeRide(String email, Long rideId) {
        User driverUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Driver driver = driverRepository.findByUser(driverUser)
                .orElseThrow(() -> new ResourceNotFoundException("Driver", "userId", driverUser.getId()));

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride", "id", rideId));

        if (!ride.getDriver().getId().equals(driverUser.getId())) {
            throw new RuntimeException("Unauthorized action! You are not the assigned driver.");
        }

        if (ride.getStatus() != RideStatus.STARTED) {
            throw new RuntimeException("Ride cannot be completed. Status: " + ride.getStatus());
        }

        ride.setStatus(RideStatus.COMPLETED);
        ride.setCompletedAt(LocalDateTime.now());
        Ride completedRide = rideRepository.save(ride);

        // Process Payment Automatically (Mock completion)
        Payment payment = Payment.builder()
                .ride(completedRide)
                .amount(completedRide.getFare())
                .status(PaymentStatus.COMPLETED)
                .paymentMethod(PaymentMethod.CASH) // Default to Cash
                .build();
        paymentRepository.save(payment);

        driver.setIsAvailable(true); // Available again
        driverRepository.save(driver);

        return completedRide;
    }

    public EarningsResponse getDriverEarnings(String email) {
        User driverUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        List<Ride> completedRides = rideRepository.findByDriverAndStatus(driverUser, RideStatus.COMPLETED);

        BigDecimal totalEarnings = completedRides.stream()
                .map(Ride::getFare)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalRides = completedRides.size();

        // Calculate Average Rating
        double averageRating = 0.0;
        if (totalRides > 0) {
            List<Rating> ratings = ratingRepository.findByRideIn(completedRides);
            if (!ratings.isEmpty()) {
                double sum = ratings.stream()
                        .mapToDouble(Rating::getRatingValue)
                        .sum();
                averageRating = sum / ratings.size();
                averageRating = Math.round(averageRating * 10.0) / 10.0;
            }
        }

        return new EarningsResponse(totalEarnings, totalRides, averageRating);
    }

    public List<Ride> getDriverHistory(String email) {
        User driverUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return rideRepository.findByDriverOrderByCreatedAtDesc(driverUser);
    }

    @Transactional
    public Driver updateProfile(String email, ProfileUpdateRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Driver driver = driverRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Driver", "userId", user.getId()));

        if (request.getName() != null) {
            user.setName(request.getName());
            userRepository.save(user);
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
            userRepository.save(user);
        }
        if (request.getVehicleType() != null) driver.setVehicleType(request.getVehicleType());
        if (request.getVehicleNumber() != null) driver.setVehicleNumber(request.getVehicleNumber());
        if (request.getLicenseNumber() != null) driver.setLicenseNumber(request.getLicenseNumber());
        if (request.getIsAvailable() != null) driver.setIsAvailable(request.getIsAvailable());
        if (request.getCurrentLatitude() != null) driver.setCurrentLatitude(request.getCurrentLatitude());
        if (request.getCurrentLongitude() != null) driver.setCurrentLongitude(request.getCurrentLongitude());

        return driverRepository.save(driver);
    }

    public Driver getDriverProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return driverRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Driver", "userId", user.getId()));
    }
}
