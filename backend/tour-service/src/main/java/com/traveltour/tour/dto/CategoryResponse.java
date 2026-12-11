package com.traveltour.tour.dto;

import com.traveltour.tour.entity.Category;

public record CategoryResponse(Long id, String name, String description, Boolean status) {

    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getStatus());
    }
}
