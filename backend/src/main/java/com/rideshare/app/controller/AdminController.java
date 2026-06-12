package com.rideshare.app.controller;

import com.rideshare.app.model.Driver;
import com.rideshare.app.model.Payment;
import com.rideshare.app.model.Ride;
import com.rideshare.app.model.User;
import com.rideshare.app.payload.AdminDashboardStats;
import com.rideshare.app.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardStats> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PutMapping("/users/{userId}/block")
    public ResponseEntity<User> toggleUserBlock(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.toggleUserBlockStatus(userId));
    }

    @GetMapping("/drivers/pending")
    public ResponseEntity<List<Driver>> getPendingDrivers() {
        return ResponseEntity.ok(adminService.getPendingDrivers());
    }

    @PutMapping("/drivers/{driverId}/approve")
    public ResponseEntity<Driver> approveDriver(@PathVariable Long driverId, @RequestParam boolean approve) {
        return ResponseEntity.ok(adminService.approveDriver(driverId, approve));
    }

    @GetMapping("/rides")
    public ResponseEntity<List<Ride>> getAllRides() {
        return ResponseEntity.ok(adminService.getAllRides());
    }

    @GetMapping("/analytics/revenue")
    public ResponseEntity<List<Payment>> getRevenueAnalytics() {
        return ResponseEntity.ok(adminService.getAllPayments());
    }
}
