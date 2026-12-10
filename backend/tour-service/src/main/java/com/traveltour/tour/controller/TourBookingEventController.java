package com.traveltour.tour.controller;

import com.traveltour.tour.dto.TourBookingEventResponse;
import com.traveltour.tour.service.TourBookingEventService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tours/{tourId}/booking-events")
public class TourBookingEventController {

    private final TourBookingEventService service;

    public TourBookingEventController(TourBookingEventService service) {
        this.service = service;
    }

    @GetMapping
    public List<TourBookingEventResponse> getByTourId(@PathVariable Long tourId) {
        return service.getByTourId(tourId);
    }
}
