package com.traveltour.booking.service;

import com.traveltour.booking.entity.Booking;
import com.traveltour.booking.repository.BookingRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class BookingService {

    private final BookingRepository repository;

    public BookingService(BookingRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Booking> getAll() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Booking getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
    }

    public Booking create(Booking booking) {
        booking.setId(null);
        return repository.save(booking);
    }

    public Booking update(Long id, Booking updatedBooking) {
        Booking booking = getById(id);
        booking.setTourId(updatedBooking.getTourId());
        booking.setCustomerName(updatedBooking.getCustomerName());
        booking.setCustomerEmail(updatedBooking.getCustomerEmail());
        booking.setCustomerPhone(updatedBooking.getCustomerPhone());
        booking.setParticipantCount(updatedBooking.getParticipantCount());
        booking.setTravelDate(updatedBooking.getTravelDate());
        booking.setTotalPrice(updatedBooking.getTotalPrice());
        booking.setStatus(updatedBooking.getStatus());
        return repository.save(booking);
    }

    public void delete(Long id) {
        Booking booking = getById(id);
        repository.delete(booking);
    }
}
