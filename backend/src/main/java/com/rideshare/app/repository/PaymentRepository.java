package com.rideshare.app.repository;

import com.rideshare.app.model.Payment;
import com.rideshare.app.model.Ride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByRide(Ride ride);
    List<Payment> findByRideIn(List<Ride> rides);
}
