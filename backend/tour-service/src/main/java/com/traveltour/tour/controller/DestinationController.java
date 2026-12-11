package com.traveltour.tour.controller;

import com.traveltour.tour.dto.DestinationRequest;
import com.traveltour.tour.dto.DestinationResponse;
import com.traveltour.tour.entity.Destination;
import com.traveltour.tour.exception.ResourceNotFoundException;
import com.traveltour.tour.repository.DestinationRepository;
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
@RequestMapping("/api/destinations")
public class DestinationController {
    private final DestinationRepository repository;

    public DestinationController(DestinationRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<DestinationResponse> getAll() {
        return repository.findAll().stream()
                .map(DestinationResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public DestinationResponse getById(@PathVariable Long id) {
        return DestinationResponse.from(findById(id));
    }

    @PostMapping
    public ResponseEntity<DestinationResponse> create(@Valid @RequestBody DestinationRequest request) {
        Destination destination = new Destination();
        apply(request, destination);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(DestinationResponse.from(repository.save(destination)));
    }

    @PutMapping("/{id}")
    public DestinationResponse update(@PathVariable Long id, @Valid @RequestBody DestinationRequest request) {
        Destination destination = findById(id);
        apply(request, destination);
        return DestinationResponse.from(repository.save(destination));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repository.delete(findById(id));
        return ResponseEntity.noContent().build();
    }

    private Destination findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Destination not found: " + id));
    }

    private void apply(DestinationRequest request, Destination destination) {
        destination.setName(request.name());
        destination.setProvince(request.province());
        destination.setCountry(request.country());
        destination.setDescription(request.description());
    }
}
