package com.traveltour.tour.service;

import com.traveltour.tour.dto.TourRequest;
import com.traveltour.tour.dto.TourResponse;
import com.traveltour.tour.entity.Tour;
import com.traveltour.tour.exception.InsufficientSeatsException;
import com.traveltour.tour.exception.InvalidTourException;
import com.traveltour.tour.exception.ResourceNotFoundException;
import com.traveltour.tour.exception.TourUnavailableException;
import com.traveltour.tour.repository.TourRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class TourService {

    private final TourRepository repository;

    public TourService(TourRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TourResponse> getAll() {
        return repository.findAll().stream()
                .map(TourResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TourResponse getById(Long id) {
        return TourResponse.from(findById(id));
    }

    public TourResponse create(TourRequest request) {
        validateDateRange(request);
        Tour tour = new Tour();
        apply(request, tour);
        return TourResponse.from(repository.save(tour));
    }

    public TourResponse update(Long id, TourRequest request) {
        validateDateRange(request);
        Tour tour = findById(id);
        apply(request, tour);
        return TourResponse.from(repository.save(tour));
    }

    public TourResponse reserveSeats(Long id, int participantCount) {
        int updatedRows = repository.reserveSeats(id, participantCount);
        if (updatedRows == 0) {
            Tour tour = repository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Tour not found: " + id));
            if (!"ACTIVE".equalsIgnoreCase(tour.getStatus())) {
                throw new TourUnavailableException("Tour is not active: " + id);
            }
            throw new InsufficientSeatsException("Not enough available seats for tour: " + id);
        }
        return TourResponse.from(findById(id));
    }

    public void releaseSeats(Long id, int participantCount) {
        if (repository.releaseSeats(id, participantCount) == 0) {
            throw new ResourceNotFoundException("Tour not found: " + id);
        }
    }

    public void delete(Long id) {
        repository.delete(findById(id));
    }

    private Tour findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tour not found: " + id));
    }

    private void apply(TourRequest request, Tour tour) {
        tour.setName(request.name());
        tour.setDestination(request.destination());
        tour.setCategoryId(request.categoryId());
        tour.setDestinationId(request.destinationId());
        tour.setDescription(request.description());
        if (request.itinerary() != null) {
            tour.setItinerary(request.itinerary());
        }
        tour.setDurationDays(request.durationDays());
        tour.setPrice(request.price());
        tour.setAvailableSeats(request.availableSeats());
        tour.setStartDate(request.startDate());
        tour.setEndDate(request.endDate());
        tour.setStatus(request.status() == null || request.status().isBlank()
                ? "ACTIVE"
                : request.status());
        tour.setActive("ACTIVE".equalsIgnoreCase(tour.getStatus()));
        if (tour.getCapacity() == null || tour.getCapacity() < 1) {
            tour.setCapacity(request.availableSeats());
        }
        tour.setLocation(request.destination());
    }

    private void validateDateRange(TourRequest request) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new InvalidTourException("Tour end date must be on or after the start date");
        }
    }
}
