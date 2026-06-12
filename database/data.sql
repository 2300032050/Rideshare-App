-- RideShareApp Sample Seed Data
-- Database: rideshare_db
USE rideshare_db;

-- 1. Insert Users (Riders, Drivers, Admins)
-- Passwords are BCrypt hash of "password123" ($2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2)
INSERT INTO users (id, name, email, password, phone, role, status, created_at) VALUES
(1, 'Alice Smith', 'alice@rideshare.com', '$2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2', '+15550101', 'RIDER', 'ACTIVE', NOW() - INTERVAL 10 DAY),
(2, 'Bob Johnson', 'bob@rideshare.com', '$2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2', '+15550102', 'RIDER', 'ACTIVE', NOW() - INTERVAL 9 DAY),
(3, 'Charlie Brown', 'charlie@rideshare.com', '$2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2', '+15550103', 'RIDER', 'BLOCKED', NOW() - INTERVAL 8 DAY),
(4, 'David Miller', 'david@rideshare.com', '$2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2', '+15550104', 'DRIVER', 'ACTIVE', NOW() - INTERVAL 7 DAY),
(5, 'Eva Green', 'eva@rideshare.com', '$2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2', '+15550105', 'DRIVER', 'ACTIVE', NOW() - INTERVAL 6 DAY),
(6, 'Frank Wright', 'frank@rideshare.com', '$2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2', '+15550106', 'DRIVER', 'ACTIVE', NOW() - INTERVAL 5 DAY),
(7, 'Admin Master', 'admin@rideshare.com', '$2a$10$wKz0bBvWp3g8u4G6Vp835OuJbeGfI.7zK75s9D1bO.x0o/r/r6lY2', '+15550100', 'ADMIN', 'ACTIVE', NOW() - INTERVAL 12 DAY);

-- 2. Insert Drivers specific details
INSERT INTO drivers (id, user_id, license_number, vehicle_type, vehicle_number, status, is_available, current_latitude, current_longitude, created_at) VALUES
(1, 4, 'DL-89723512', 'Sedan', 'TX-77A-9988', 'APPROVED', TRUE, 40.7128, -74.0060, NOW() - INTERVAL 7 DAY),
(2, 5, 'DL-65239104', 'SUV', 'CA-55B-1122', 'APPROVED', TRUE, 34.0522, -118.2437, NOW() - INTERVAL 6 DAY),
(3, 6, 'DL-11223344', 'Sedan', 'NY-44C-5566', 'PENDING', FALSE, 40.7306, -73.9352, NOW() - INTERVAL 5 DAY);

-- 3. Insert Admins specific details
INSERT INTO admins (id, user_id, created_at) VALUES
(1, 7, NOW() - INTERVAL 12 DAY);

-- 4. Insert Rides
-- Ride 1: Completed ride
INSERT INTO rides (id, rider_id, driver_id, pickup_location, destination, pickup_latitude, pickup_longitude, destination_latitude, destination_longitude, fare, status, created_at, completed_at) VALUES
(1, 1, 4, 'Times Square, New York, NY', 'Central Park, New York, NY', 40.7580, -73.9855, 40.7851, -73.9683, 18.50, 'COMPLETED', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY + INTERVAL 25 MINUTE);

-- Ride 2: Completed ride
INSERT INTO rides (id, rider_id, driver_id, pickup_location, destination, pickup_latitude, pickup_longitude, destination_latitude, destination_longitude, fare, status, created_at, completed_at) VALUES
(2, 2, 5, 'LAX Airport, Los Angeles, CA', 'Santa Monica Pier, Los Angeles, CA', 33.9416, -118.4085, 34.0100, -118.4962, 32.75, 'COMPLETED', NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 1 DAY + INTERVAL 40 MINUTE);

-- Ride 3: Cancelled ride
INSERT INTO rides (id, rider_id, driver_id, pickup_location, destination, pickup_latitude, pickup_longitude, destination_latitude, destination_longitude, fare, status, created_at, completed_at) VALUES
(3, 1, 4, 'Empire State Building, NY', 'Brooklyn Bridge, NY', 40.7484, -73.9857, 40.7061, -73.9969, 22.00, 'CANCELLED', NOW() - INTERVAL 12 HOUR, NULL);

-- Ride 4: Active Requested ride (no driver accepted yet)
INSERT INTO rides (id, rider_id, driver_id, pickup_location, destination, pickup_latitude, pickup_longitude, destination_latitude, destination_longitude, fare, status, created_at, completed_at) VALUES
(4, 2, NULL, 'Wall Street, New York, NY', 'SoHo, New York, NY', 40.7074, -74.0113, 40.7233, -74.0030, 12.00, 'REQUESTED', NOW() - INTERVAL 10 MINUTE, NULL);

-- 5. Insert Payments
INSERT INTO payments (id, ride_id, amount, status, payment_method, created_at) VALUES
(1, 1, 18.50, 'COMPLETED', 'CARD', NOW() - INTERVAL 2 DAY + INTERVAL 25 MINUTE),
(2, 2, 32.75, 'COMPLETED', 'UPI', NOW() - INTERVAL 1 DAY + INTERVAL 40 MINUTE);

-- 6. Insert Ratings
INSERT INTO ratings (id, ride_id, rating_value, comments, rated_by, created_at) VALUES
(1, 1, 5, 'Great driver! Prompt and polite.', 'RIDER', NOW() - INTERVAL 2 DAY + INTERVAL 30 MINUTE),
(2, 2, 4, 'Smooth ride, but route had heavy traffic.', 'RIDER', NOW() - INTERVAL 1 DAY + INTERVAL 45 MINUTE);
