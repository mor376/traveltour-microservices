package com.traveltour.booking.dto;

import com.traveltour.booking.entity.Booking;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalDate;

public record BookingResponse(
        Long id,
        String bookingCode,
        LocalDateTime bookingDate,
        Long tourId,
        Long customerId,
        String customerName,
        String customerEmail,
        String customerPhone,
        Integer participantCount,
        LocalDate travelDate,
        BigDecimal totalPrice,
        String status) {

    public static BookingResponse from(Booking booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getBookingCode(),
                booking.getBookingDate(),
                booking.getTourId(),
                booking.getCustomerId(),
                booking.getCustomerName(),
                booking.getCustomerEmail(),
                booking.getCustomerPhone(),
                booking.getParticipantCount(),
                booking.getTravelDate(),
                booking.getTotalPrice(),
                booking.getStatus());
    }
}
