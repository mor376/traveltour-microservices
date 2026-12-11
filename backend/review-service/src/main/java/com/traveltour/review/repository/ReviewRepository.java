package com.traveltour.review.repository;

import com.traveltour.review.entity.Review;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findAllByTourIdOrderByCreatedAtDesc(Long tourId);
    List<Review> findAllByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Review> findAllByTourIdAndCustomerIdOrderByCreatedAtDesc(Long tourId, Long customerId);
    List<Review> findAllByOrderByCreatedAtDesc();
}
