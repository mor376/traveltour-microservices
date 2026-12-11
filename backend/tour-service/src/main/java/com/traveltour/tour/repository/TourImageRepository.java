package com.traveltour.tour.repository;

import com.traveltour.tour.entity.TourImage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TourImageRepository extends JpaRepository<TourImage, Long> {
    List<TourImage> findByTourId(Long tourId);
}
