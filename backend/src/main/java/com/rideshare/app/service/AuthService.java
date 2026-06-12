package com.rideshare.app.service;

import com.rideshare.app.config.JwtTokenProvider;
import com.rideshare.app.model.*;
import com.rideshare.app.payload.*;
import com.rideshare.app.repository.*;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(AuthenticationManager authenticationManager, UserRepository userRepository,
                       DriverRepository driverRepository, AdminRepository adminRepository,
                       PasswordEncoder passwordEncoder, JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.driverRepository = driverRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public User registerUser(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new RuntimeException("Email already exists!");
        }

        Role role;
        try {
            role = Role.valueOf(registerRequest.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid role specified!");
        }

        User user = User.builder()
                .name(registerRequest.getName())
                .email(registerRequest.getEmail())
                .password(passwordEncoder.encode(registerRequest.getPassword()))
                .phone(registerRequest.getPhone())
                .role(role)
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);

        // If registered role is DRIVER, initialize empty Driver record
        if (role == Role.DRIVER) {
            Driver driver = Driver.builder()
                    .user(savedUser)
                    .licenseNumber("PENDING_" + savedUser.getId())
                    .vehicleType("Sedan") // default placeholder
                    .vehicleNumber("PENDING_" + savedUser.getId())
                    .status(DriverStatus.PENDING)
                    .isAvailable(false)
                    .currentLatitude(0.0)
                    .currentLongitude(0.0)
                    .build();
            driverRepository.save(driver);
        } else if (role == Role.ADMIN) {
            Admin admin = Admin.builder()
                    .user(savedUser)
                    .build();
            adminRepository.save(admin);
        }

        return savedUser;
    }

    public AuthResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found after authentication!"));

        if (user.getStatus() == UserStatus.BLOCKED) {
            throw new RuntimeException("Your account has been blocked by the Administrator!");
        }

        return new AuthResponse(jwt, user.getId(), user.getName(), user.getEmail(), user.getRole().name());
    }

    public boolean forgotPassword(String email) {
        // Mock success, in real apps we trigger an email reset
        return userRepository.existsByEmail(email);
    }
}
