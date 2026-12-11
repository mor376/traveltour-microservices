package com.traveltour.booking.repository;

import com.traveltour.booking.entity.Booking;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomerEmailIgnoreCase(String customerEmail);
    List<Booking> findByCustomerId(Long customerId);
}
