
package com.smartrent.controller;

import com.smartrent.service.ReviewService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping("/add")
    public ResponseEntity<?> addReview(
            @RequestParam Long userId,
            @RequestParam Long propertyId,
            @RequestParam Integer rating,
            @RequestParam String comment) {

        return ResponseEntity.ok(
                reviewService.addReview(
                        userId, propertyId, rating, comment));
    }

    @GetMapping("/property/{propertyId}")
    public ResponseEntity<?> getPropertyReviews(
            @PathVariable Long propertyId) {

        return ResponseEntity.ok(
                reviewService.getPropertyReviews(propertyId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserReviews(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                reviewService.getUserReviews(userId));
    }
}
