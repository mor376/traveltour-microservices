package com.traveltour.tour.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record SeatReservationRequest(@NotNull @Positive Integer participantCount) {
}
