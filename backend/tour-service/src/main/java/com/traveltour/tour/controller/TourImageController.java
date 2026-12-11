package com.traveltour.tour.controller;

import com.traveltour.tour.entity.TourImage;
import com.traveltour.tour.exception.ResourceNotFoundException;
import com.traveltour.tour.repository.TourImageRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class TourImageController {
    private final TourImageRepository repository;

    public TourImageController(TourImageRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/tours/{tourId}/images")
    public List<TourImage> getByTour(@PathVariable Long tourId) {
        return repository.findByTourId(tourId);
    }

    @PostMapping("/tours/{tourId}/images")
    public ResponseEntity<TourImage> create(@PathVariable Long tourId, @Valid @RequestBody TourImage image) {
        image.setId(null);
        image.setTourId(tourId);
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(image));
    }

    @PutMapping("/tour-images/{id}")
    public TourImage update(@PathVariable Long id, @Valid @RequestBody TourImage request) {
        TourImage image = findById(id);
        image.setImageUrl(request.getImageUrl());
        image.setIsThumbnail(request.getIsThumbnail());
        return repository.save(image);
    }

    @DeleteMapping("/tour-images/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repository.delete(findById(id));
        return ResponseEntity.noContent().build();
    }

    private TourImage findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tour image not found: " + id));
    }
}
