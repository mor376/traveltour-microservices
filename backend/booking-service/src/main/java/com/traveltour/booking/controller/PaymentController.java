package com.traveltour.booking.controller;

import com.traveltour.booking.dto.PaymentRequest;
import com.traveltour.booking.dto.PaymentResponse;
import com.traveltour.booking.entity.Payment;
import com.traveltour.booking.repository.PaymentRepository;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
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
public class PaymentController {
    private final PaymentRepository repository;

    public PaymentController(PaymentRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/bookings/{bookingId}/payments")
    public List<PaymentResponse> getByBooking(@PathVariable Long bookingId) {
        return repository.findByBookingId(bookingId).stream()
                .map(PaymentResponse::from)
                .toList();
    }

    @PostMapping("/bookings/{bookingId}/payments")
    public ResponseEntity<PaymentResponse> create(
            @PathVariable Long bookingId,
            @Valid @RequestBody PaymentRequest request) {
        Payment payment = new Payment();
        payment.setAmount(request.amount());
        payment.setPaymentMethod(request.paymentMethod());
        payment.setPaymentStatus(request.paymentStatus());
        payment.setTransactionCode(request.transactionCode());
        payment.setId(null);
        payment.setBookingId(bookingId);
        applyPaymentTime(payment);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(PaymentResponse.from(repository.save(payment)));
    }

    @PutMapping("/payments/{id}")
    public PaymentResponse update(@PathVariable Long id, @Valid @RequestBody PaymentRequest request) {
        Payment payment = findById(id);
        payment.setAmount(request.amount());
        payment.setPaymentMethod(request.paymentMethod());
        payment.setPaymentStatus(request.paymentStatus());
        payment.setTransactionCode(request.transactionCode());
        applyPaymentTime(payment);
        return PaymentResponse.from(repository.save(payment));
    }

    @DeleteMapping("/payments/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repository.delete(findById(id));
        return ResponseEntity.noContent().build();
    }

    private void applyPaymentTime(Payment payment) {
        if ("PAID".equalsIgnoreCase(payment.getPaymentStatus())) {
            if (payment.getPaidAt() == null) {
                payment.setPaidAt(LocalDateTime.now());
            }
        } else {
            payment.setPaidAt(null);
        }
    }

    private Payment findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Payment not found: " + id));
    }
}
