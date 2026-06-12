package com.rideshare.app.repository;

import com.rideshare.app.model.Ride;
import com.rideshare.app.model.User;
import com.rideshare.app.model.RideStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {
    List<Ride> findByRiderOrderByCreatedAtDesc(User rider);
    List<Ride> findByDriverOrderByCreatedAtDesc(User driver);
    List<Ride> findByStatus(RideStatus status);
    List<Ride> findByDriverAndStatus(User driver, RideStatus status);
}
