
package com.traveltour.booking.controller;

import com.traveltour.booking.dto.BookingCreateRequest;
import com.traveltour.booking.dto.BookingResponse;
import com.traveltour.booking.dto.BookingUpdateRequest;
import com.traveltour.booking.dto.CustomerSyncResponse;
import com.traveltour.booking.dto.CustomerProfileUpdateRequest;
import com.traveltour.booking.service.BookingService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService service;

    public BookingController(BookingService service) {
        this.service = service;
    }

    @GetMapping("/test")
    public String testBookingService() {
        return "Booking Service is running!";
    }

    @GetMapping
    public List<BookingResponse> getAll() {
        return service.getAll();
    }

    @PostMapping("/sync-customers")
    public CustomerSyncResponse syncCustomers() {
        return service.syncCustomers();
    }

    @PutMapping("/customer-profile")
    public ResponseEntity<Void> syncCustomerProfile(@Valid @RequestBody CustomerProfileUpdateRequest request) {
        service.syncCustomerProfile(request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(params = "email")
    public List<BookingResponse> getByCustomerEmail(@RequestParam String email) {
        return service.getByCustomerEmail(email);
    }

    @GetMapping("/{id}")
    public BookingResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody BookingCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public BookingResponse update(@PathVariable Long id, @Valid @RequestBody BookingUpdateRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
