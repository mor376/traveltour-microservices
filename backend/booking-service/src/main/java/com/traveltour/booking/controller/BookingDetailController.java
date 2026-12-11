package com.traveltour.booking.controller;

import com.traveltour.booking.dto.BookingDetailRequest;
import com.traveltour.booking.dto.BookingDetailResponse;
import com.traveltour.booking.entity.BookingDetail;
import com.traveltour.booking.repository.BookingDetailRepository;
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
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class BookingDetailController {
    private final BookingDetailRepository repository;

    public BookingDetailController(BookingDetailRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/bookings/{bookingId}/details")
    public List<BookingDetailResponse> getByBooking(@PathVariable Long bookingId) {
        return repository.findByBookingId(bookingId).stream()
                .map(BookingDetailResponse::from)
                .toList();
    }

    @PostMapping("/bookings/{bookingId}/details")
    public ResponseEntity<BookingDetailResponse> create(
            @PathVariable Long bookingId,
            @Valid @RequestBody BookingDetailRequest request) {
        BookingDetail detail = new BookingDetail();
        detail.setFullName(request.fullName());
        detail.setGender(request.gender());
        detail.setDateOfBirth(request.dateOfBirth());
        detail.setIdentityNumber(request.identityNumber());
        detail.setId(null);
        detail.setBookingId(bookingId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BookingDetailResponse.from(repository.save(detail)));
    }

    @PutMapping("/booking-details/{id}")
    public BookingDetailResponse update(
            @PathVariable Long id,
            @Valid @RequestBody BookingDetailRequest request) {
        BookingDetail detail = findById(id);
        detail.setFullName(request.fullName());
        detail.setGender(request.gender());
        detail.setDateOfBirth(request.dateOfBirth());
        detail.setIdentityNumber(request.identityNumber());
        return BookingDetailResponse.from(repository.save(detail));
    }

    @DeleteMapping("/booking-details/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repository.delete(findById(id));
        return ResponseEntity.noContent().build();
    }

    private BookingDetail findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Booking detail not found: " + id));
    }
}
