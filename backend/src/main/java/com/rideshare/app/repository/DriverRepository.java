package com.rideshare.app.repository;

import com.rideshare.app.model.Driver;
import com.rideshare.app.model.User;
import com.rideshare.app.model.DriverStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByUser(User user);
    Optional<Driver> findByUserId(Long userId);
    List<Driver> findByStatus(DriverStatus status);
    List<Driver> findByIsAvailableTrueAndStatus(DriverStatus status);
}
