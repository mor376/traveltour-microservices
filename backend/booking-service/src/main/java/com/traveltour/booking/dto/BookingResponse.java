package com.traveltour.booking.dto;

import com.traveltour.booking.entity.Booking;
import java.math.BigDecimal;
import java.time.LocalDate;

public record BookingResponse(
        Long id,
        Long tourId,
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
                booking.getTourId(),
                booking.getCustomerName(),
                booking.getCustomerEmail(),
                booking.getCustomerPhone(),
                booking.getParticipantCount(),
                booking.getTravelDate(),
                booking.getTotalPrice(),
                booking.getStatus());
    }
}
