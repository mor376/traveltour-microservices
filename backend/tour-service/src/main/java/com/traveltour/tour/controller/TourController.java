package com.traveltour.tour.controller;

import com.traveltour.tour.dto.SeatReservationRequest;
import com.traveltour.tour.dto.TourRequest;
import com.traveltour.tour.dto.TourResponse;
import com.traveltour.tour.service.TourService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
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
    private final String port;

    public TourController(TourService service, @Value("${server.port:8081}") String port) {
        this.service = service;
        this.port = port;
    }

    @GetMapping("/instance")
    public String getInstance() {
        return "Tour Service - Port: " + port;
    }

    @GetMapping
    public List<TourResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public TourResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<TourResponse> create(@Valid @RequestBody TourRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public TourResponse update(@PathVariable Long id, @Valid @RequestBody TourRequest request) {
        return service.update(id, request);
    }

    @PostMapping("/{id}/reservations")
    public TourResponse reserveSeats(
            @PathVariable Long id,
            @Valid @RequestBody SeatReservationRequest request) {
        return service.reserveSeats(id, request.participantCount());
    }

    @PostMapping("/{id}/reservations/release")
    public ResponseEntity<Void> releaseSeats(
            @PathVariable Long id,
            @Valid @RequestBody SeatReservationRequest request) {
        service.releaseSeats(id, request.participantCount());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}