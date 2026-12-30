package com.traveltour.booking.service;

import com.traveltour.booking.client.CustomerClient;
import com.traveltour.booking.client.TourClient;
import com.traveltour.booking.client.dto.CustomerProfileResponse;
import com.traveltour.booking.client.dto.TourResponse;
import com.traveltour.booking.dto.BookingCreateRequest;
import com.traveltour.booking.dto.BookingResponse;
import com.traveltour.booking.dto.BookingUpdateRequest;
import com.traveltour.booking.dto.CustomerSyncResponse;
import com.traveltour.booking.dto.CustomerProfileUpdateRequest;
import com.traveltour.booking.entity.Booking;
import com.traveltour.booking.entity.BookingDetail;
import com.traveltour.booking.exception.BookingValidationException;
import com.traveltour.booking.messaging.dto.BookingCreatedMessage;
import com.traveltour.booking.messaging.dto.BookingCancelledMessage;
import com.traveltour.booking.repository.BookingDetailRepository;
import com.traveltour.booking.repository.BookingRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class BookingService {

    private static final Set<String> BOOKING_STATUSES = Set.of("PENDING", "CONFIRMED", "CANCELLED");

    private final BookingRepository repository;
    private final BookingDetailRepository detailRepository;
    private final CustomerClient customerClient;
    private final TourClient tourClient;
    private final ApplicationEventPublisher eventPublisher;

    public BookingService(
            BookingRepository repository,
            BookingDetailRepository detailRepository,
            CustomerClient customerClient,
            TourClient tourClient,
            ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.detailRepository = detailRepository;
        this.customerClient = customerClient;
        this.tourClient = tourClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAll() {
        return repository.findAll().stream()
                .map(BookingResponse::from)
                .toList();
    }

    public CustomerSyncResponse syncCustomers() {
        Map<String, List<Booking>> bookingsByEmail = new LinkedHashMap<>();
        for (Booking booking : repository.findAll()) {
            if (booking.getCustomerEmail() == null || booking.getCustomerEmail().isBlank()) {
                throw new BookingValidationException("Booking customer email is required for synchronization");
            }
            String normalizedEmail = booking.getCustomerEmail().trim().toLowerCase(Locale.ROOT);
            bookingsByEmail.computeIfAbsent(normalizedEmail, ignored -> new java.util.ArrayList<>())
                    .add(booking);
        }

        int bookingsLinked = 0;
        for (List<Booking> bookings : bookingsByEmail.values()) {
            Booking representative = bookings.stream()
                    .max((left, right) -> {
                        if (left.getBookingDate() == null) return right.getBookingDate() == null ? 0 : -1;
                        if (right.getBookingDate() == null) return 1;
                        return left.getBookingDate().compareTo(right.getBookingDate());
                    })
                    .orElseThrow();
            CustomerProfileResponse customer = customerClient.upsert(
                    representative.getCustomerName(),
                    representative.getCustomerEmail(),
                    representative.getCustomerPhone());

            for (Booking booking : bookings) {
                if (!customer.id().equals(booking.getCustomerId())) {
                    booking.setCustomerId(customer.id());
                    bookingsLinked++;
                }
            }
        }

        repository.saveAll(bookingsByEmail.values().stream().flatMap(List::stream).toList());
        return new CustomerSyncResponse(bookingsByEmail.size(), bookingsLinked);
    }

    public int syncCustomerProfile(CustomerProfileUpdateRequest request) {
        List<Booking> bookings = repository.findByCustomerId(request.customerId());
        for (Booking booking : bookings) {
            booking.setCustomerName(request.fullName().trim());
            booking.setCustomerEmail(request.email().trim());
            booking.setCustomerPhone(request.phone().trim());
        }
        if (!bookings.isEmpty()) {
            repository.saveAll(bookings);
        }
        return bookings.size();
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
        CustomerProfileResponse customer = customerClient.getByEmail(request.customerEmail());
        TourResponse tour = tourClient.reserveSeats(request.tourId(), request.participantCount());
        if (request.travelDate().isBefore(tour.startDate()) || request.travelDate().isAfter(tour.endDate())) {
            tourClient.releaseSeats(request.tourId(), request.participantCount());
            throw new BookingValidationException("Travel date must be within the tour dates");
        }

        Booking booking = new Booking();
        booking.setBookingCode("TT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setBookingDate(LocalDateTime.now());
        booking.setTourId(request.tourId());
        booking.setCustomerId(customer.id());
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
            BookingDetail primaryTraveler = new BookingDetail();
            primaryTraveler.setBookingId(savedBooking.getId());
            primaryTraveler.setFullName(request.customerName());
            detailRepository.saveAndFlush(primaryTraveler);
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
        CustomerProfileResponse customer = null;
        if (booking.getCustomerId() == null
                || !request.customerEmail().trim().equalsIgnoreCase(booking.getCustomerEmail())) {
            customer = customerClient.getByEmail(request.customerEmail());
        }
        TourResponse tour = tourClient.getTour(booking.getTourId());
        if (request.travelDate().isBefore(tour.startDate()) || request.travelDate().isAfter(tour.endDate())) {
            throw new BookingValidationException("Travel date must be within the tour dates");
        }

        String previousStatus = booking.getStatus();
        String nextStatus = previousStatus;
        if (request.status() != null && !request.status().isBlank()) {
            nextStatus = request.status().trim().toUpperCase(Locale.ROOT);
            if (!BOOKING_STATUSES.contains(nextStatus)) {
                throw new BookingValidationException("Booking status must be PENDING, CONFIRMED or CANCELLED");
            }
        }

        boolean releasedSeats = false;
        boolean reservedSeats = false;
        if (!"CANCELLED".equals(previousStatus) && "CANCELLED".equals(nextStatus)) {
            tourClient.releaseSeats(booking.getTourId(), booking.getParticipantCount());
            releasedSeats = true;
        } else if ("CANCELLED".equals(previousStatus) && !"CANCELLED".equals(nextStatus)) {
            tourClient.reserveSeats(booking.getTourId(), booking.getParticipantCount());
            reservedSeats = true;
        }

        booking.setCustomerName(request.customerName());
        booking.setCustomerEmail(request.customerEmail());
        booking.setCustomerPhone(request.customerPhone());
        if (customer != null) {
            booking.setCustomerId(customer.id());
        }
        booking.setTravelDate(request.travelDate());
        booking.setStatus(nextStatus);
        booking.setTotalPrice(tour.price().multiply(BigDecimal.valueOf(booking.getParticipantCount())));
        try {
            Booking saved = repository.saveAndFlush(booking);
            if ("CANCELLED".equals(nextStatus) && !"CANCELLED".equals(previousStatus)) {
                eventPublisher.publishEvent(new BookingCancelledMessage(
                        UUID.randomUUID(), saved.getId(), saved.getTourId(),
                        saved.getParticipantCount(), saved.getTravelDate(),
                        saved.getCustomerEmail(), Instant.now()));
            }
            return BookingResponse.from(saved);
        } catch (RuntimeException persistenceFailure) {
            try {
                if (releasedSeats) {
                    tourClient.reserveSeats(booking.getTourId(), booking.getParticipantCount());
                } else if (reservedSeats) {
                    tourClient.releaseSeats(booking.getTourId(), booking.getParticipantCount());
                }
            } catch (RuntimeException seatAdjustmentFailure) {
                persistenceFailure.addSuppressed(seatAdjustmentFailure);
            }
            throw persistenceFailure;
        }
    }

    public void delete(Long id) {
        Booking booking = findById(id);
        boolean releasedSeats = !"CANCELLED".equalsIgnoreCase(booking.getStatus());
        if (releasedSeats) {
            tourClient.releaseSeats(booking.getTourId(), booking.getParticipantCount());
        }
        try {
            repository.delete(booking);
            repository.flush();
            eventPublisher.publishEvent(new BookingCancelledMessage(
                    UUID.randomUUID(), booking.getId(), booking.getTourId(),
                    booking.getParticipantCount(), booking.getTravelDate(),
                    booking.getCustomerEmail(), Instant.now()));
        } catch (RuntimeException persistenceFailure) {
            if (releasedSeats) {
                try {
                    tourClient.reserveSeats(booking.getTourId(), booking.getParticipantCount());
                } catch (RuntimeException reservationFailure) {
                    persistenceFailure.addSuppressed(reservationFailure);
                }
            }
            throw persistenceFailure;
        }
    }

    private Booking findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found: " + id));
    }
}
