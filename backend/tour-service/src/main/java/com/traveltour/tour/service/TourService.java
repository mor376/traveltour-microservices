package com.traveltour.tour.service;

import com.traveltour.tour.entity.Tour;
import com.traveltour.tour.repository.TourRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class TourService {

    private final TourRepository repository;

    public TourService(TourRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Tour> getAll() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Tour getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tour not found"));
    }

    public Tour create(Tour tour) {
        tour.setId(null);
        return repository.save(tour);
    }

    public Tour update(Long id, Tour updatedTour) {
        Tour tour = getById(id);
        tour.setName(updatedTour.getName());
        tour.setDestination(updatedTour.getDestination());
        tour.setDescription(updatedTour.getDescription());
        tour.setDurationDays(updatedTour.getDurationDays());
        tour.setPrice(updatedTour.getPrice());
        tour.setAvailableSeats(updatedTour.getAvailableSeats());
        tour.setStartDate(updatedTour.getStartDate());
        tour.setEndDate(updatedTour.getEndDate());
        return repository.save(tour);
    }

    public void delete(Long id) {
        Tour tour = getById(id);
        repository.delete(tour);
    }
}
