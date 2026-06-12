package com.rideshare.app.repository;

import com.rideshare.app.model.Rating;
import com.rideshare.app.model.Ride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByRide(Ride ride);
    List<Rating> findByRideIn(List<Ride> rides);
}
