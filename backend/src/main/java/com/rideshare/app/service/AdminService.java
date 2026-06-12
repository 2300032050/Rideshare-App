package com.rideshare.app.service;

import com.rideshare.app.exception.ResourceNotFoundException;
import com.rideshare.app.model.*;
import com.rideshare.app.payload.AdminDashboardStats;
import com.rideshare.app.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final RideRepository rideRepository;
    private final PaymentRepository paymentRepository;

    public AdminService(UserRepository userRepository, DriverRepository driverRepository,
                        RideRepository rideRepository, PaymentRepository paymentRepository) {
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.rideRepository = rideRepository;
        this.paymentRepository = paymentRepository;
    }

    public AdminDashboardStats getDashboardStats() {
        long totalRiders = userRepository.findByRole(Role.RIDER).size();
        long totalDrivers = userRepository.findByRole(Role.DRIVER).size();
        long totalRides = rideRepository.count();

        List<Payment> payments = paymentRepository.findAll();
        BigDecimal totalRevenue = payments.stream()
                .filter(p -> p.getStatus() == PaymentStatus.COMPLETED)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new AdminDashboardStats(totalRiders, totalDrivers, totalRides, totalRevenue);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User toggleUserBlockStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (user.getRole() == Role.ADMIN) {
            throw new RuntimeException("Cannot block/unblock an Administrator account!");
        }

        if (user.getStatus() == UserStatus.ACTIVE) {
            user.setStatus(UserStatus.BLOCKED);
        } else {
            user.setStatus(UserStatus.ACTIVE);
        }

        return userRepository.save(user);
    }

    public List<Driver> getPendingDrivers() {
        return driverRepository.findByStatus(DriverStatus.PENDING);
    }

    @Transactional
    public Driver approveDriver(Long driverId, boolean approve) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver", "id", driverId));

        if (approve) {
            driver.setStatus(DriverStatus.APPROVED);
        } else {
            driver.setStatus(DriverStatus.REJECTED);
        }

        return driverRepository.save(driver);
    }

    public List<Ride> getAllRides() {
        return rideRepository.findAll();
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
}
