package com.traveltour.review.service;

import com.traveltour.review.dto.ReviewImageRequest;
import com.traveltour.review.dto.ReviewImageResponse;
import com.traveltour.review.dto.ReviewRequest;
import com.traveltour.review.dto.ReviewModerationRequest;
import com.traveltour.review.dto.ReviewResponse;
import com.traveltour.review.entity.Review;
import com.traveltour.review.entity.ReviewImage;
import com.traveltour.review.exception.ResourceNotFoundException;
import com.traveltour.review.repository.ReviewImageRepository;
import com.traveltour.review.repository.ReviewRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final ReviewImageRepository imageRepository;

    public ReviewService(ReviewRepository reviewRepository, ReviewImageRepository imageRepository) {
        this.reviewRepository = reviewRepository;
        this.imageRepository = imageRepository;
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getAll(Long tourId, Long customerId) {
        List<Review> reviews;
        if (tourId != null && customerId != null) {
            reviews = reviewRepository.findAllByTourIdAndCustomerIdOrderByCreatedAtDesc(tourId, customerId);
        } else if (tourId != null) {
            reviews = reviewRepository.findAllByTourIdOrderByCreatedAtDesc(tourId);
        } else if (customerId != null) {
            reviews = reviewRepository.findAllByCustomerIdOrderByCreatedAtDesc(customerId);
        } else {
            reviews = reviewRepository.findAllByOrderByCreatedAtDesc();
        }
        return reviews.stream().map(ReviewResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ReviewResponse getById(Long id) {
        return ReviewResponse.from(findReview(id));
    }

    public ReviewResponse create(ReviewRequest request) {
        Review review = new Review();
        apply(request, review);
        return ReviewResponse.from(reviewRepository.save(review));
    }

    public ReviewResponse update(Long id, ReviewRequest request) {
        Review review = findReview(id);
        apply(request, review);
        return ReviewResponse.from(reviewRepository.save(review));
    }

    public ReviewResponse moderate(Long id, ReviewModerationRequest request) {
        Review review = findReview(id);
        review.setStatus(request.status());
        review.setAdminResponse(request.adminResponse());
        review.setReported(request.reported());
        return ReviewResponse.from(reviewRepository.save(review));
    }

    public void delete(Long id) {
        reviewRepository.delete(findReview(id));
    }

    @Transactional(readOnly = true)
    public List<ReviewImageResponse> getImages(Long reviewId) {
        findReview(reviewId);
        return imageRepository.findAllByReviewIdOrderById(reviewId).stream()
                .map(ReviewImageResponse::from)
                .toList();
    }

    public ReviewImageResponse addImage(Long reviewId, ReviewImageRequest request) {
        Review review = findReview(reviewId);
        ReviewImage image = new ReviewImage();
        image.setReview(review);
        apply(request, image);
        return ReviewImageResponse.from(imageRepository.save(image));
    }

    public ReviewImageResponse updateImage(Long reviewId, Long imageId, ReviewImageRequest request) {
        findReview(reviewId);
        ReviewImage image = findImage(reviewId, imageId);
        apply(request, image);
        return ReviewImageResponse.from(imageRepository.save(image));
    }

    public void deleteImage(Long reviewId, Long imageId) {
        findReview(reviewId);
        imageRepository.delete(findImage(reviewId, imageId));
    }

    private Review findReview(Long id) {
        return reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + id));
    }

    private ReviewImage findImage(Long reviewId, Long imageId) {
        return imageRepository.findByIdAndReviewId(imageId, reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review image not found: " + imageId));
    }

    private void apply(ReviewRequest request, Review review) {
        review.setTourId(request.tourId());
        review.setCustomerId(request.customerId());
        review.setRating(request.rating());
        review.setTitle(request.title());
        review.setComment(request.comment());
    }

    private void apply(ReviewImageRequest request, ReviewImage image) {
        image.setImageUrl(request.imageUrl());
        image.setCaption(request.caption());
    }
}
