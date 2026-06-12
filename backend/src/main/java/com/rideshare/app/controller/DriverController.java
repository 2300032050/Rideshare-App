package com.rideshare.app.controller;

import com.rideshare.app.model.Driver;
import com.rideshare.app.model.Ride;
import com.rideshare.app.payload.DriverLicenseUpload;
import com.rideshare.app.payload.EarningsResponse;
import com.rideshare.app.payload.ProfileUpdateRequest;
import com.rideshare.app.service.DriverService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    @PutMapping("/license")
    public ResponseEntity<Driver> uploadLicense(Principal principal, @Valid @RequestBody DriverLicenseUpload request) {
        return ResponseEntity.ok(driverService.uploadLicenseDetails(principal.getName(), request));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<Ride>> getActiveRequests() {
        return ResponseEntity.ok(driverService.getActiveRideRequests());
    }

    @PutMapping("/rides/{rideId}/accept")
    public ResponseEntity<Ride> acceptRide(Principal principal, @PathVariable Long rideId) {
        return ResponseEntity.ok(driverService.acceptRide(principal.getName(), rideId));
    }

    @PutMapping("/rides/{rideId}/start")
    public ResponseEntity<Ride> startRide(Principal principal, @PathVariable Long rideId) {
        return ResponseEntity.ok(driverService.startRide(principal.getName(), rideId));
    }

    @PutMapping("/rides/{rideId}/complete")
    public ResponseEntity<Ride> completeRide(Principal principal, @PathVariable Long rideId) {
        return ResponseEntity.ok(driverService.completeRide(principal.getName(), rideId));
    }

    @GetMapping("/earnings")
    public ResponseEntity<EarningsResponse> getEarnings(Principal principal) {
        return ResponseEntity.ok(driverService.getDriverEarnings(principal.getName()));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Ride>> getHistory(Principal principal) {
        return ResponseEntity.ok(driverService.getDriverHistory(principal.getName()));
    }

    @GetMapping("/profile")
    public ResponseEntity<Driver> getProfile(Principal principal) {
        return ResponseEntity.ok(driverService.getDriverProfile(principal.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<Driver> updateProfile(Principal principal, @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(driverService.updateProfile(principal.getName(), request));
    }
}
