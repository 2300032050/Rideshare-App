package com.rideshare.app.payload;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardStats {
    private Long totalRiders;
    private Long totalDrivers;
    private Long totalRides;
    private BigDecimal totalRevenue;
}
