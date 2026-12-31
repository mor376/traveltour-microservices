package com.traveltour.tour.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tours")
public class TourConfigController {

    private final String message;

    public TourConfigController(
            @Value("${app.message:Welcome to Tour Service}") String message) {
        this.message = message;
    }

    @GetMapping("/message")
    public String getMessage() {
        return message;
    }
}
