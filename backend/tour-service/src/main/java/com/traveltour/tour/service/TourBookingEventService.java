package com.traveltour.tour.service;

import com.traveltour.tour.dto.TourBookingEventResponse;
import com.traveltour.tour.entity.TourBookingEvent;
import com.traveltour.tour.exception.ResourceNotFoundException;
import com.traveltour.tour.messaging.dto.BookingCreatedMessage;
import com.traveltour.tour.messaging.dto.BookingCancelledMessage;
import com.traveltour.tour.repository.TourBookingEventRepository;
import com.traveltour.tour.repository.TourBookingCancellationRepository;
import com.traveltour.tour.repository.TourRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class TourBookingEventService {

    private static final Logger logger = LoggerFactory.getLogger(TourBookingEventService.class);

    private final TourBookingEventRepository eventRepository;
    private final TourBookingCancellationRepository cancellationRepository;
    private final TourRepository tourRepository;

    public TourBookingEventService(
            TourBookingEventRepository eventRepository,
            TourBookingCancellationRepository cancellationRepository,
            TourRepository tourRepository) {
        this.eventRepository = eventRepository;
        this.cancellationRepository = cancellationRepository;
        this.tourRepository = tourRepository;
    }

    public void recordBooking(BookingCreatedMessage message) {
        if (message.bookingId() == null || message.tourId() == null
                || message.eventId() == null || message.participantCount() < 1
                || message.travelDate() == null || message.totalPrice() == null
                || message.createdAt() == null) {
            throw new IllegalArgumentException("Booking-created message is missing required data");
        }
        if (eventRepository.existsByEventId(message.eventId())
                || eventRepository.existsByBookingId(message.bookingId())) {
            logger.info("Booking-created event for booking {} was already processed", message.bookingId());
            return;
        }
        if (!tourRepository.existsById(message.tourId())) {
            throw new ResourceNotFoundException("Tour not found for booking event: " + message.tourId());
        }

        eventRepository.save(new TourBookingEvent(
                message.eventId(),
                message.bookingId(),
                message.tourId(),
                message.participantCount(),
                message.travelDate(),
                message.totalPrice(),
                message.createdAt()));
        logger.info("Recorded booking {} for tour {}", message.bookingId(), message.tourId());
    }

    public void recordCancellation(BookingCancelledMessage message) {
        if (message.bookingId() == null || message.tourId() == null
                || message.eventId() == null || message.participantCount() < 1
                || message.travelDate() == null || message.createdAt() == null) {
            throw new IllegalArgumentException("Booking-cancelled message is missing required data");
        }
        if (cancellationRepository.existsByEventId(message.eventId())
                || cancellationRepository.existsByBookingId(message.bookingId())) {
            logger.info("Booking-cancelled event for booking {} was already processed", message.bookingId());
            return;
        }
        if (!tourRepository.existsById(message.tourId())) {
            throw new ResourceNotFoundException("Tour not found for cancellation event: " + message.tourId());
        }

        cancellationRepository.save(new com.traveltour.tour.entity.TourBookingCancellation(
                message.eventId(), message.bookingId(), message.tourId(),
                message.participantCount(), message.travelDate(),
                message.customerEmail(), message.createdAt()));
        logger.info("Recorded cancellation for booking {} and tour {}", message.bookingId(), message.tourId());
    }

    @Transactional(readOnly = true)
    public List<TourBookingEventResponse> getByTourId(Long tourId) {
        if (!tourRepository.existsById(tourId)) {
            throw new ResourceNotFoundException("Tour not found: " + tourId);
        }
        return eventRepository.findByTourIdOrderByCreatedAtDesc(tourId).stream()
                .map(TourBookingEventResponse::from)
                .toList();
    }
}
