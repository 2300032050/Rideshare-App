package com.rideshare.app.payload;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProfileUpdateRequest {
    private String name;
    private String phone;
    private String vehicleType;
    private String vehicleNumber;
    private String licenseNumber;
    private Boolean isAvailable;
    private Double currentLatitude;
    private Double currentLongitude;
}
