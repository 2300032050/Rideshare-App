package com.rideshare.app.service;

import com.rideshare.app.exception.ResourceNotFoundException;
import com.rideshare.app.model.*;
import com.rideshare.app.payload.*;
import com.rideshare.app.repository.RideRepository;
import com.rideshare.app.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class RiderService {

    private final RideRepository rideRepository;
    private final UserRepository userRepository;

    public RiderService(RideRepository rideRepository, UserRepository userRepository) {
        this.rideRepository = rideRepository;
        this.userRepository = userRepository;
    }

    public FareEstimationResponse estimateFare(FareEstimationRequest request) {
        double distance = calculateDistance(
                request.getPickupLatitude(), request.getPickupLongitude(),
                request.getDestinationLatitude(), request.getDestinationLongitude()
        );

        // Round to 2 decimal places
        double distanceKm = Math.round(distance * 100.0) / 100.0;

        // Sedan: Base $5.00 + $1.50/km
        BigDecimal fareSedan = BigDecimal.valueOf(5.00 + (distanceKm * 1.50)).setScale(2, RoundingMode.HALF_UP);
        // SUV: Base $8.00 + $2.20/km
        BigDecimal fareSUV = BigDecimal.valueOf(8.00 + (distanceKm * 2.20)).setScale(2, RoundingMode.HALF_UP);
        // Bike: Base $2.50 + $0.80/km
        BigDecimal fareBike = BigDecimal.valueOf(2.50 + (distanceKm * 0.80)).setScale(2, RoundingMode.HALF_UP);

        return new FareEstimationResponse(distanceKm, fareSedan, fareSUV, fareBike);
    }

    @Transactional
    public Ride bookRide(String email, RideBookRequest request) {
        User rider = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Ride ride = Ride.builder()
                .rider(rider)
                .pickupLocation(request.getPickupLocation())
                .destination(request.getDestination())
                .pickupLatitude(request.getPickupLatitude())
                .pickupLongitude(request.getPickupLongitude())
                .destinationLatitude(request.getDestinationLatitude())
                .destinationLongitude(request.getDestinationLongitude())
                .fare(request.getFare())
                .status(RideStatus.REQUESTED)
                .build();

        return rideRepository.save(ride);
    }

    @Transactional
    public Ride cancelRide(String email, Long rideId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride", "id", rideId));

        // Security check: ensure rider is the owner of the ride
        if (!ride.getRider().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized action! You cannot cancel this ride.");
        }

        if (ride.getStatus() == RideStatus.COMPLETED || ride.getStatus() == RideStatus.CANCELLED) {
            throw new RuntimeException("Ride cannot be cancelled. Current status: " + ride.getStatus());
        }

        ride.setStatus(RideStatus.CANCELLED);
        return rideRepository.save(ride);
    }

    public Ride getRideDetails(Long rideId) {
        return rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride", "id", rideId));
    }

    public List<Ride> getRiderHistory(String email) {
        User rider = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return rideRepository.findByRiderOrderByCreatedAtDesc(rider);
    }

    @Transactional
    public User updateProfile(String email, ProfileUpdateRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());

        return userRepository.save(user);
    }

    // Distance calculation using Haversine formula
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Radius of the earth in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
