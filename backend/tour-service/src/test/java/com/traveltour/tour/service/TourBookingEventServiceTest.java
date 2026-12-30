package com.traveltour.tour.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.traveltour.tour.entity.TourBookingEvent;
import com.traveltour.tour.exception.ResourceNotFoundException;
import com.traveltour.tour.messaging.dto.BookingCreatedMessage;
import com.traveltour.tour.messaging.dto.BookingCancelledMessage;
import com.traveltour.tour.repository.TourBookingEventRepository;
import com.traveltour.tour.repository.TourBookingCancellationRepository;
import com.traveltour.tour.repository.TourRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TourBookingEventServiceTest {

    @Mock
    private TourBookingEventRepository eventRepository;

    @Mock
    private TourRepository tourRepository;

    @Mock
    private TourBookingCancellationRepository cancellationRepository;

    @InjectMocks
    private TourBookingEventService service;

    @Test
    void recordsBookingEventForAnExistingTour() {
        BookingCreatedMessage message = message();
        when(eventRepository.existsByEventId(any(UUID.class))).thenReturn(false);
        when(eventRepository.existsByBookingId(42L)).thenReturn(false);
        when(tourRepository.existsById(7L)).thenReturn(true);

        service.recordBooking(message);

        ArgumentCaptor<TourBookingEvent> captor = ArgumentCaptor.forClass(TourBookingEvent.class);
        verify(eventRepository).save(captor.capture());
        assertEquals(42L, captor.getValue().getBookingId());
        assertEquals(7L, captor.getValue().getTourId());
        assertEquals(2, captor.getValue().getParticipantCount());
    }

    @Test
    void ignoresDuplicateBookingEvents() {
        when(eventRepository.existsByEventId(any(UUID.class))).thenReturn(false);
        when(eventRepository.existsByBookingId(42L)).thenReturn(true);

        service.recordBooking(message());

        verify(eventRepository, never()).save(any(TourBookingEvent.class));
        verify(tourRepository, never()).existsById(7L);
    }

    @Test
    void rejectsBookingEventsForUnknownTours() {
        when(eventRepository.existsByEventId(any(UUID.class))).thenReturn(false);
        when(eventRepository.existsByBookingId(42L)).thenReturn(false);
        when(tourRepository.existsById(7L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> service.recordBooking(message()));

        verify(eventRepository, never()).save(any(TourBookingEvent.class));
    }

    @Test
    void rejectsMalformedBookingEvents() {
        BookingCreatedMessage malformed = new BookingCreatedMessage(
                null, null, null, 0, null, null, null);

        assertThrows(IllegalArgumentException.class, () -> service.recordBooking(malformed));
    }

    @Test
    void recordsCancellationWithoutDuplicatingEvents() {
        BookingCancelledMessage message = new BookingCancelledMessage(
                UUID.randomUUID(), 42L, 7L, 2,
                LocalDate.of(2027, 1, 15), "client@example.com",
                Instant.parse("2026-12-11T00:00:00Z"));
        when(cancellationRepository.existsByEventId(any(UUID.class))).thenReturn(false);
        when(cancellationRepository.existsByBookingId(42L)).thenReturn(false);
        when(tourRepository.existsById(7L)).thenReturn(true);

        service.recordCancellation(message);

        ArgumentCaptor<com.traveltour.tour.entity.TourBookingCancellation> captor =
                ArgumentCaptor.forClass(com.traveltour.tour.entity.TourBookingCancellation.class);
        verify(cancellationRepository).save(captor.capture());
        assertEquals(42L, captor.getValue().getBookingId());
    }

    private BookingCreatedMessage message() {
        return new BookingCreatedMessage(
                UUID.randomUUID(),
                42L,
                7L,
                2,
                LocalDate.of(2027, 1, 15),
                new BigDecimal("250.00"),
                Instant.parse("2026-12-11T00:00:00Z"));
    }
}
