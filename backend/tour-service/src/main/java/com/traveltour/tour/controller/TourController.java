package com.traveltour.tour.controller;

import com.traveltour.tour.entity.Tour;
import com.traveltour.tour.service.TourService;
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
@RequestMapping("/api/tours")
public class TourController {

    private final TourService service;

    public TourController(TourService service) {
        this.service = service;
    }

    @GetMapping
    public List<Tour> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Tour getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<Tour> create(@Valid @RequestBody Tour tour) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(tour));
    }

    @PutMapping("/{id}")
    public Tour update(@PathVariable Long id, @Valid @RequestBody Tour tour) {
        return service.update(id, tour);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}