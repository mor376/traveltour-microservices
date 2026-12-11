package com.traveltour.tour.controller;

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
    public List<Destination> getAll() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Destination getById(@PathVariable Long id) {
        return findById(id);
    }

    @PostMapping
    public ResponseEntity<Destination> create(@Valid @RequestBody Destination destination) {
        destination.setId(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(destination));
    }

    @PutMapping("/{id}")
    public Destination update(@PathVariable Long id, @Valid @RequestBody Destination request) {
        Destination destination = findById(id);
        destination.setName(request.getName());
        destination.setProvince(request.getProvince());
        destination.setCountry(request.getCountry());
        destination.setDescription(request.getDescription());
        return repository.save(destination);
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
}
