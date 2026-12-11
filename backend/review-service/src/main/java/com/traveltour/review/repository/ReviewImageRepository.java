package com.traveltour.review.repository;

import com.traveltour.review.entity.ReviewImage;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewImageRepository extends JpaRepository<ReviewImage, Long> {
    List<ReviewImage> findAllByReviewIdOrderById(Long reviewId);
    Optional<ReviewImage> findByIdAndReviewId(Long id, Long reviewId);
}
