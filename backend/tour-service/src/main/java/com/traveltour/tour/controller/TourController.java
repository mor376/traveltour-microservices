package com.traveltour.tour.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TourController {

    @GetMapping("/api/tours")
    public String getTours() {
        return "Tour Service is running!";
    }
}