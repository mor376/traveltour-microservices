package com.traveltour.review.controller;

import com.traveltour.review.dto.ReviewImageRequest;
import com.traveltour.review.dto.ReviewImageResponse;
import com.traveltour.review.service.ReviewService;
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
@RequestMapping("/api/reviews/{reviewId}/images")
public class ReviewImageController {
    private final ReviewService service;

    public ReviewImageController(ReviewService service) {
        this.service = service;
    }

    @GetMapping
    public List<ReviewImageResponse> getAll(@PathVariable Long reviewId) {
        return service.getImages(reviewId);
    }

    @PostMapping
    public ResponseEntity<ReviewImageResponse> create(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewImageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addImage(reviewId, request));
    }

    @PutMapping("/{imageId}")
    public ReviewImageResponse update(
            @PathVariable Long reviewId,
            @PathVariable Long imageId,
            @Valid @RequestBody ReviewImageRequest request) {
        return service.updateImage(reviewId, imageId, request);
    }

    @DeleteMapping("/{imageId}")
    public ResponseEntity<Void> delete(@PathVariable Long reviewId, @PathVariable Long imageId) {
        service.deleteImage(reviewId, imageId);
        return ResponseEntity.noContent().build();
    }
}
