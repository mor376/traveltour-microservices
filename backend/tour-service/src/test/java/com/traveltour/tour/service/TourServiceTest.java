package com.traveltour.tour.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.traveltour.tour.entity.Tour;
import com.traveltour.tour.repository.TourRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class TourServiceTest {

    @Mock
    private TourRepository repository;

    @InjectMocks
    private TourService service;

    @Test
    void createIgnoresClientSuppliedId() {
        Tour tour = new Tour();
        tour.setId(42L);
        when(repository.save(tour)).thenReturn(tour);

        service.create(tour);

        ArgumentCaptor<Tour> captor = ArgumentCaptor.forClass(Tour.class);
        verify(repository).save(captor.capture());
        assertNull(captor.getValue().getId());
    }

    @Test
    void getByIdReturnsNotFoundWhenTourDoesNotExist() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.getById(99L));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }
}
