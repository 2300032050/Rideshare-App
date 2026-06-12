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
public class FareEstimationResponse {
    private Double distanceKm;
    private BigDecimal fareSedan;
    private BigDecimal fareSUV;
    private BigDecimal fareBike;
}
