package com.traveltour.booking.dto;

import com.traveltour.booking.entity.BookingDetail;
import java.time.LocalDate;

public record BookingDetailResponse(
        Long id,
        Long bookingId,
        String fullName,
        String gender,
        LocalDate dateOfBirth,
        String identityNumber) {

    public static BookingDetailResponse from(BookingDetail detail) {
        return new BookingDetailResponse(
                detail.getId(),
                detail.getBookingId(),
                detail.getFullName(),
                detail.getGender(),
                detail.getDateOfBirth(),
                detail.getIdentityNumber());
    }
}
