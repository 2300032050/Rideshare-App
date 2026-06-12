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
public class EarningsResponse {
    private BigDecimal totalEarnings;
    private Integer totalRides;
    private Double averageRating;
}
