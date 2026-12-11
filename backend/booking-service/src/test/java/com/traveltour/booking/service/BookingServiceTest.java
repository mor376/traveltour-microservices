package com.traveltour.booking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.never;

import com.traveltour.booking.client.CustomerClient;
import com.traveltour.booking.client.TourClient;
import com.traveltour.booking.client.dto.CustomerProfileResponse;
import com.traveltour.booking.messaging.dto.BookingCreatedMessage;
import com.traveltour.booking.exception.BookingValidationException;
import com.traveltour.booking.dto.BookingCreateRequest;
import com.traveltour.booking.dto.BookingResponse;
import com.traveltour.booking.dto.BookingUpdateRequest;
import com.traveltour.booking.entity.Booking;
import com.traveltour.booking.entity.BookingDetail;
import com.traveltour.booking.repository.BookingDetailRepository;
import com.traveltour.booking.repository.BookingRepository;
import com.traveltour.booking.client.dto.TourResponse;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.context.ApplicationEventPublisher;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository repository;

    @Mock
    private BookingDetailRepository detailRepository;

    @Mock
    private CustomerClient customerClient;

    @Mock
    private TourClient tourClient;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private BookingService service;

    @Test
    void createReservesSeatsAndCalculatesPriceFromTourService() {
        BookingCreateRequest request = new BookingCreateRequest(
                7L, "Nguyen Van An", "an@example.com", "0901234567",
                2, LocalDate.of(2027, 1, 15));
        when(customerClient.getByEmail("an@example.com")).thenReturn(customerProfile("an@example.com"));
        TourResponse tour = new TourResponse(
                7L, "Da Lat Weekend", "Da Lat", "Tour description", 3,
                new BigDecimal("125.00"), 3,
                LocalDate.of(2027, 1, 15), LocalDate.of(2027, 1, 17), "ACTIVE");
        when(tourClient.reserveSeats(7L, 2)).thenReturn(tour);
        when(repository.saveAndFlush(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            booking.setId(42L);
            return booking;
        });

        BookingResponse response = service.create(request);

        verify(customerClient).getByEmail("an@example.com");
        verify(tourClient).reserveSeats(7L, 2);
        verify(detailRepository).saveAndFlush(any(BookingDetail.class));
        verify(eventPublisher).publishEvent(any(BookingCreatedMessage.class));
        assertEquals(42L, response.id());
        assertEquals(100L, response.customerId());
        assertEquals(new BigDecimal("250.00"), response.totalPrice());
        assertEquals("PENDING", response.status());
    }

    @Test
    void createRejectsUnknownCustomerBeforeReservingTourSeats() {
        BookingCreateRequest request = new BookingCreateRequest(
                7L, "Nguyen Van An", "missing@example.com", "0901234567",
                2, LocalDate.of(2027, 1, 15));
        when(customerClient.getByEmail("missing@example.com"))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        assertThrows(ResponseStatusException.class, () -> service.create(request));

        verify(tourClient, never()).reserveSeats(7L, 2);
        verify(repository, never()).saveAndFlush(any(Booking.class));
        verify(eventPublisher, never()).publishEvent(any(BookingCreatedMessage.class));
    }

    @Test
    void getByIdReturnsNotFoundWhenBookingDoesNotExist() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.getById(99L));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }

    @Test
    void getByCustomerEmailReturnsOnlyMatchingBookings() {
        when(repository.findByCustomerEmailIgnoreCase("an@example.com"))
                .thenReturn(List.of(existingBooking()));

        List<BookingResponse> responses = service.getByCustomerEmail(" an@example.com ");

        assertEquals(1, responses.size());
        assertEquals("an@example.com", responses.get(0).customerEmail());
    }

    @Test
    void updateKeepsTourAndParticipantCountAndRecalculatesAuthoritativePrice() {
        Booking booking = existingBooking();
        TourResponse tour = tourResponse(new BigDecimal("125.00"));
        when(repository.findById(42L)).thenReturn(Optional.of(booking));
        when(customerClient.getByEmail("updated@example.com"))
                .thenReturn(customerProfile("updated@example.com"));
        when(tourClient.getTour(7L)).thenReturn(tour);
        when(repository.saveAndFlush(booking)).thenReturn(booking);

        BookingResponse response = service.update(42L, new BookingUpdateRequest(
                "Updated Customer", "updated@example.com", "0912345678", LocalDate.of(2027, 1, 16)));

        assertEquals(7L, response.tourId());
        assertEquals(2, response.participantCount());
        assertEquals(100L, response.customerId());
        assertEquals(new BigDecimal("250.00"), response.totalPrice());
        assertEquals("Updated Customer", response.customerName());
    }

    @Test
    void cancellingBookingReleasesSeats() {
        Booking booking = existingBooking();
        when(repository.findById(42L)).thenReturn(Optional.of(booking));
        when(tourClient.getTour(7L)).thenReturn(tourResponse(new BigDecimal("125.00")));
        doNothing().when(tourClient).releaseSeats(7L, 2);
        when(repository.saveAndFlush(booking)).thenReturn(booking);

        BookingResponse response = service.update(42L, new BookingUpdateRequest(
                booking.getCustomerName(),
                booking.getCustomerEmail(),
                booking.getCustomerPhone(),
                booking.getTravelDate(),
                "CANCELLED"));

        verify(tourClient).releaseSeats(7L, 2);
        assertEquals("CANCELLED", response.status());
    }

    @Test
    void reactivatingCancelledBookingReservesSeats() {
        Booking booking = existingBooking();
        booking.setStatus("CANCELLED");
        when(repository.findById(42L)).thenReturn(Optional.of(booking));
        when(tourClient.getTour(7L)).thenReturn(tourResponse(new BigDecimal("125.00")));
        when(tourClient.reserveSeats(7L, 2)).thenReturn(tourResponse(new BigDecimal("125.00")));
        when(repository.saveAndFlush(booking)).thenReturn(booking);

        BookingResponse response = service.update(42L, new BookingUpdateRequest(
                booking.getCustomerName(),
                booking.getCustomerEmail(),
                booking.getCustomerPhone(),
                booking.getTravelDate(),
                "CONFIRMED"));

        verify(tourClient).reserveSeats(7L, 2);
        assertEquals("CONFIRMED", response.status());
    }

    @Test
    void updateRejectsUnknownBookingStatus() {
        Booking booking = existingBooking();
        when(repository.findById(42L)).thenReturn(Optional.of(booking));
        when(tourClient.getTour(7L)).thenReturn(tourResponse(new BigDecimal("125.00")));

        assertThrows(BookingValidationException.class, () -> service.update(42L, new BookingUpdateRequest(
                booking.getCustomerName(),
                booking.getCustomerEmail(),
                booking.getCustomerPhone(),
                booking.getTravelDate(),
                "UNKNOWN")));

        verify(repository, never()).saveAndFlush(any(Booking.class));
    }

    @Test
    void updateRejectsTravelDateOutsideTourDates() {
        when(repository.findById(42L)).thenReturn(Optional.of(existingBooking()));
        when(tourClient.getTour(7L)).thenReturn(tourResponse(new BigDecimal("125.00")));

        assertThrows(BookingValidationException.class, () -> service.update(42L, new BookingUpdateRequest(
                "Updated Customer", "updated@example.com", "0912345678", LocalDate.of(2027, 1, 18))));

        verify(repository, never()).save(any(Booking.class));
    }

    @Test
    void deleteReleasesReservedSeatsBeforeRemovingBooking() {
        when(repository.findById(42L)).thenReturn(Optional.of(existingBooking()));
        doNothing().when(tourClient).releaseSeats(7L, 2);

        service.delete(42L);

        verify(tourClient).releaseSeats(7L, 2);
        verify(repository).delete(any(Booking.class));
        verify(repository).flush();
    }

    @Test
    void deleteCanceledBookingDoesNotReleaseSeatsAgain() {
        Booking canceledBooking = existingBooking();
        canceledBooking.setStatus("CANCELLED");
        when(repository.findById(42L)).thenReturn(Optional.of(canceledBooking));

        service.delete(42L);

        verify(tourClient, never()).releaseSeats(7L, 2);
        verify(repository).delete(canceledBooking);
        verify(repository).flush();
    }

    @Test
    void createReleasesSeatsIfBookingPersistenceFails() {
        BookingCreateRequest request = new BookingCreateRequest(
                7L, "Nguyen Van An", "an@example.com", "0901234567",
                2, LocalDate.of(2027, 1, 15));
        when(customerClient.getByEmail("an@example.com")).thenReturn(customerProfile("an@example.com"));
        TourResponse tour = new TourResponse(
                7L, "Da Lat Weekend", "Da Lat", "Tour description", 3,
                new BigDecimal("125.00"), 3,
                LocalDate.of(2027, 1, 15), LocalDate.of(2027, 1, 17), "ACTIVE");
        when(tourClient.reserveSeats(7L, 2)).thenReturn(tour);
        when(repository.saveAndFlush(any(Booking.class))).thenThrow(new IllegalStateException("database failure"));
        doNothing().when(tourClient).releaseSeats(7L, 2);

        assertThrows(IllegalStateException.class, () -> service.create(request));

        verify(tourClient).releaseSeats(7L, 2);
        verify(eventPublisher, never()).publishEvent(any(BookingCreatedMessage.class));
    }

    @Test
    void createReleasesSeatsIfBookingDetailPersistenceFails() {
        BookingCreateRequest request = new BookingCreateRequest(
                7L, "Nguyen Van An", "an@example.com", "0901234567",
                2, LocalDate.of(2027, 1, 15));
        when(customerClient.getByEmail("an@example.com")).thenReturn(customerProfile("an@example.com"));
        when(tourClient.reserveSeats(7L, 2)).thenReturn(tourResponse(new BigDecimal("125.00")));
        when(repository.saveAndFlush(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            booking.setId(42L);
            return booking;
        });
        when(detailRepository.saveAndFlush(any(BookingDetail.class)))
                .thenThrow(new IllegalStateException("booking detail persistence failure"));
        doNothing().when(tourClient).releaseSeats(7L, 2);

        assertThrows(IllegalStateException.class, () -> service.create(request));

        verify(tourClient).releaseSeats(7L, 2);
        verify(eventPublisher, never()).publishEvent(any(BookingCreatedMessage.class));
    }

    private Booking existingBooking() {
        Booking booking = new Booking();
        booking.setId(42L);
        booking.setTourId(7L);
        booking.setCustomerId(100L);
        booking.setCustomerName("Nguyen Van An");
        booking.setCustomerEmail("an@example.com");
        booking.setCustomerPhone("0901234567");
        booking.setParticipantCount(2);
        booking.setTravelDate(LocalDate.of(2027, 1, 15));
        booking.setTotalPrice(new BigDecimal("250.00"));
        booking.setStatus("PENDING");
        return booking;
    }

    private CustomerProfileResponse customerProfile(String email) {
        return new CustomerProfileResponse(100L, "Nguyen Van An", email, "0901234567");
    }

    private TourResponse tourResponse(BigDecimal price) {
        return new TourResponse(
                7L, "Da Lat Weekend", "Da Lat", "Tour description", 3,
                price, 3, LocalDate.of(2027, 1, 15), LocalDate.of(2027, 1, 17), "ACTIVE");
    }
}
