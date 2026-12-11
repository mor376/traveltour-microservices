package com.traveltour.booking.service;

import com.traveltour.booking.client.TourClient;
import com.traveltour.booking.client.dto.TourResponse;
import com.traveltour.booking.dto.BookingCreateRequest;
import com.traveltour.booking.dto.BookingResponse;
import com.traveltour.booking.dto.BookingUpdateRequest;
import com.traveltour.booking.entity.Booking;
import com.traveltour.booking.exception.BookingValidationException;
import com.traveltour.booking.messaging.dto.BookingCreatedMessage;
import com.traveltour.booking.repository.BookingRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class BookingService {

    private final BookingRepository repository;
    private final TourClient tourClient;
    private final ApplicationEventPublisher eventPublisher;

    public BookingService(
            BookingRepository repository,
            TourClient tourClient,
            ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.tourClient = tourClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAll() {
        return repository.findAll().stream()
                .map(BookingResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getByCustomerEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new BookingValidationException("Customer email is required");
        }
        return repository.findByCustomerEmailIgnoreCase(email.trim()).stream()
                .map(BookingResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getById(Long id) {
        return repository.findById(id)
                .map(BookingResponse::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found: " + id));
    }

    public BookingResponse create(BookingCreateRequest request) {
        TourResponse tour = tourClient.reserveSeats(request.tourId(), request.participantCount());
        if (request.travelDate().isBefore(tour.startDate()) || request.travelDate().isAfter(tour.endDate())) {
            tourClient.releaseSeats(request.tourId(), request.participantCount());
            throw new BookingValidationException("Travel date must be within the tour dates");
        }

        Booking booking = new Booking();
        booking.setBookingCode("TT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setBookingDate(LocalDateTime.now());
        booking.setTourId(request.tourId());
        booking.setCustomerName(request.customerName());
        booking.setCustomerEmail(request.customerEmail());
        booking.setCustomerPhone(request.customerPhone());
        booking.setParticipantCount(request.participantCount());
        booking.setTravelDate(request.travelDate());
        booking.setTotalPrice(tour.price().multiply(BigDecimal.valueOf(request.participantCount())));
        booking.setStatus("PENDING");
        Booking savedBooking;
        try {
            savedBooking = repository.saveAndFlush(booking);
        } catch (RuntimeException persistenceFailure) {
            try {
                tourClient.releaseSeats(request.tourId(), request.participantCount());
            } catch (RuntimeException releaseFailure) {
                persistenceFailure.addSuppressed(releaseFailure);
            }
            throw persistenceFailure;
        }
        eventPublisher.publishEvent(new BookingCreatedMessage(
                UUID.randomUUID(),
                savedBooking.getId(),
                savedBooking.getTourId(),
                savedBooking.getParticipantCount(),
                savedBooking.getTravelDate(),
                savedBooking.getTotalPrice(),
                Instant.now()));
        return BookingResponse.from(savedBooking);
    }

    public BookingResponse update(Long id, BookingUpdateRequest request) {
        Booking booking = findById(id);
        TourResponse tour = tourClient.getTour(booking.getTourId());
        if (request.travelDate().isBefore(tour.startDate()) || request.travelDate().isAfter(tour.endDate())) {
            throw new BookingValidationException("Travel date must be within the tour dates");
        }

        booking.setCustomerName(request.customerName());
        booking.setCustomerEmail(request.customerEmail());
        booking.setCustomerPhone(request.customerPhone());
        booking.setTravelDate(request.travelDate());
        if (request.status() != null && !request.status().isBlank()) {
            booking.setStatus(request.status());
        }
        booking.setTotalPrice(tour.price().multiply(BigDecimal.valueOf(booking.getParticipantCount())));
        return BookingResponse.from(repository.save(booking));
    }

    public void delete(Long id) {
        Booking booking = findById(id);
        tourClient.releaseSeats(booking.getTourId(), booking.getParticipantCount());
        try {
            repository.delete(booking);
            repository.flush();
        } catch (RuntimeException persistenceFailure) {
            try {
                tourClient.reserveSeats(booking.getTourId(), booking.getParticipantCount());
            } catch (RuntimeException reservationFailure) {
                persistenceFailure.addSuppressed(reservationFailure);
            }
            throw persistenceFailure;
        }
    }

    private Booking findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found: " + id));
    }
}
