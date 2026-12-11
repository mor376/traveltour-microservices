package com.traveltour.tour.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.traveltour.tour.dto.CategoryRequest;
import com.traveltour.tour.dto.CategoryResponse;
import com.traveltour.tour.entity.Category;
import com.traveltour.tour.repository.CategoryRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

@ExtendWith(MockitoExtension.class)
class CategoryControllerTest {

    @Mock
    private CategoryRepository repository;

    @InjectMocks
    private CategoryController controller;

    @Test
    void createPersistsAndReturnsSelectedIcon() {
        when(repository.save(any(Category.class))).thenAnswer(invocation -> {
            Category category = invocation.getArgument(0);
            category.setId(12L);
            return category;
        });

        ResponseEntity<CategoryResponse> response = controller.create(
                new CategoryRequest("Beach & Island", "Sea tours", true, "island"));

        ArgumentCaptor<Category> categoryCaptor = ArgumentCaptor.forClass(Category.class);
        verify(repository).save(categoryCaptor.capture());
        assertEquals("island", categoryCaptor.getValue().getIcon());
        assertNotNull(response.getBody());
        assertEquals("island", response.getBody().icon());
    }

    @Test
    void updatePreservesIconWhenOlderClientOmitsIt() {
        Category category = new Category();
        category.setId(12L);
        category.setName("Beach");
        category.setIcon("island");
        when(repository.findById(12L)).thenReturn(Optional.of(category));
        when(repository.save(any(Category.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CategoryResponse response = controller.update(
                12L,
                new CategoryRequest("Coastal Tours", "Sea tours", true, null));

        assertEquals("island", response.icon());
        verify(repository).save(category);
    }
}
