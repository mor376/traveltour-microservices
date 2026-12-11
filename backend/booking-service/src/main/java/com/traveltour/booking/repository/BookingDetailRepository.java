package com.traveltour.booking.repository;

import com.traveltour.booking.entity.BookingDetail;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingDetailRepository extends JpaRepository<BookingDetail, Long> {
    List<BookingDetail> findByBookingId(Long bookingId);
}
