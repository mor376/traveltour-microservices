package com.traveltour.tour.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.when;

import com.traveltour.tour.dto.TourRequest;
import com.traveltour.tour.dto.TourResponse;
import com.traveltour.tour.entity.Tour;
import com.traveltour.tour.exception.InsufficientSeatsException;
import com.traveltour.tour.exception.InvalidTourException;
import com.traveltour.tour.exception.ResourceNotFoundException;
import com.traveltour.tour.exception.TourUnavailableException;
import com.traveltour.tour.repository.TourRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TourServiceTest {

    @Mock
    private TourRepository repository;

    @InjectMocks
    private TourService service;

    @Test
    void createMapsRequestToEntity() {
        TourRequest request = new TourRequest(
                "Da Lat Weekend", "Da Lat", null, null, "Tour description", "Day 1: Da Lat",
                3, new BigDecimal("125.00"), 10,
                LocalDate.of(2027, 1, 15), LocalDate.of(2027, 1, 17), "ACTIVE");
        when(repository.save(any(Tour.class))).thenAnswer(invocation -> invocation.getArgument(0));

        service.create(request);

        ArgumentCaptor<Tour> captor = ArgumentCaptor.forClass(Tour.class);
        verify(repository).save(captor.capture());
        assertNull(captor.getValue().getId());
        assertEquals("Da Lat Weekend", captor.getValue().getName());
        assertEquals("Day 1: Da Lat", captor.getValue().getItinerary());
    }

    @Test
    void updatePreservesItineraryWhenRequestOmitsIt() {
        Tour tour = new Tour();
        tour.setId(7L);
        tour.setItinerary("Day 1: Da Lat");
        when(repository.findById(7L)).thenReturn(Optional.of(tour));
        when(repository.save(any(Tour.class))).thenAnswer(invocation -> invocation.getArgument(0));
        TourRequest request = new TourRequest(
                "Da Lat Weekend", "Da Lat", null, null, "Updated description", null,
                3, new BigDecimal("125.00"), 10,
                LocalDate.of(2027, 1, 15), LocalDate.of(2027, 1, 17), "ACTIVE");

        TourResponse response = service.update(7L, request);

        assertEquals("Day 1: Da Lat", response.itinerary());
    }

    @Test
    void createRejectsEndDateBeforeStartDate() {
        TourRequest request = new TourRequest(
                "Da Lat Weekend", "Da Lat", "Tour description",
                3, new BigDecimal("125.00"), 10,
                LocalDate.of(2027, 1, 17), LocalDate.of(2027, 1, 15));

        assertThrows(InvalidTourException.class, () -> service.create(request));

        verify(repository, never()).save(any(Tour.class));
    }

    @Test
    void getByIdReturnsNotFoundWhenTourDoesNotExist() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> service.getById(99L));

        assertEquals("Tour not found: 99", exception.getMessage());
    }

    @Test
    void reserveSeatsReturnsUpdatedTourWhenSeatsAreAvailable() {
        Tour tour = new Tour();
        tour.setId(7L);
        tour.setName("Da Lat Weekend");
        tour.setDestination("Da Lat");
        tour.setPrice(new BigDecimal("125.00"));
        tour.setAvailableSeats(3);
        tour.setStartDate(LocalDate.of(2027, 1, 15));
        tour.setEndDate(LocalDate.of(2027, 1, 17));
        when(repository.reserveSeats(7L, 2)).thenReturn(1);
        when(repository.findById(7L)).thenReturn(Optional.of(tour));

        TourResponse response = service.reserveSeats(7L, 2);

        verify(repository).reserveSeats(7L, 2);
        assertEquals(7L, response.id());
        assertEquals(3, response.availableSeats());
    }

    @Test
    void reserveSeatsRejectsWhenCapacityIsInsufficient() {
        Tour tour = new Tour();
        tour.setId(7L);
        tour.setStatus("ACTIVE");
        when(repository.reserveSeats(7L, 2)).thenReturn(0);
        when(repository.findById(7L)).thenReturn(Optional.of(tour));

        InsufficientSeatsException exception = assertThrows(
                InsufficientSeatsException.class,
                () -> service.reserveSeats(7L, 2));

        assertEquals("Not enough available seats for tour: 7", exception.getMessage());
    }

    @Test
    void reserveSeatsRejectsInactiveTours() {
        Tour tour = new Tour();
        tour.setId(7L);
        tour.setStatus("INACTIVE");
        when(repository.reserveSeats(7L, 2)).thenReturn(0);
        when(repository.findById(7L)).thenReturn(Optional.of(tour));

        assertThrows(TourUnavailableException.class, () -> service.reserveSeats(7L, 2));
    }
}
