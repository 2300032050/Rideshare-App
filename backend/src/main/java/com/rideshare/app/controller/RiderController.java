package com.rideshare.app.controller;

import com.rideshare.app.model.Ride;
import com.rideshare.app.model.User;
import com.rideshare.app.payload.FareEstimationRequest;
import com.rideshare.app.payload.FareEstimationResponse;
import com.rideshare.app.payload.ProfileUpdateRequest;
import com.rideshare.app.payload.RideBookRequest;
import com.rideshare.app.service.RiderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rides")
public class RiderController {

    private final RiderService riderService;

    public RiderController(RiderService riderService) {
        this.riderService = riderService;
    }

    @PostMapping("/estimate")
    public ResponseEntity<FareEstimationResponse> estimateFare(@Valid @RequestBody FareEstimationRequest request) {
        return ResponseEntity.ok(riderService.estimateFare(request));
    }

    @PostMapping("/book")
    public ResponseEntity<Ride> bookRide(Principal principal, @Valid @RequestBody RideBookRequest request) {
        return ResponseEntity.ok(riderService.bookRide(principal.getName(), request));
    }

    @PutMapping("/{rideId}/cancel")
    public ResponseEntity<Ride> cancelRide(Principal principal, @PathVariable Long rideId) {
        return ResponseEntity.ok(riderService.cancelRide(principal.getName(), rideId));
    }

    @GetMapping("/{rideId}")
    public ResponseEntity<Ride> getRideDetails(@PathVariable Long rideId) {
        return ResponseEntity.ok(riderService.getRideDetails(rideId));
    }

    @GetMapping("/rider/history")
    public ResponseEntity<List<Ride>> getRiderHistory(Principal principal) {
        return ResponseEntity.ok(riderService.getRiderHistory(principal.getName()));
    }

    @PutMapping("/rider/profile")
    public ResponseEntity<User> updateRiderProfile(Principal principal, @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(riderService.updateProfile(principal.getName(), request));
    }
}
