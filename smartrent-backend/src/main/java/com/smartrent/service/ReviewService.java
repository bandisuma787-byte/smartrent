
package com.smartrent.service;

import com.smartrent.entity.Review;
import com.smartrent.entity.Property;
import com.smartrent.entity.User;
import com.smartrent.repository.ReviewRepository;
import com.smartrent.repository.PropertyRepository;
import com.smartrent.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    public Review addReview(
            Long userId, Long propertyId,
            Integer rating, String comment) {

        if (rating == null || rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Property not found"));

        Review review = new Review();

        review.setUser(user);
        review.setProperty(property);
        review.setRating(rating);
        review.setComment(comment);

        return reviewRepository.save(review);
    }

    public List<Review> getPropertyReviews(Long propertyId) {
        return reviewRepository.findByPropertyId(propertyId);
    }

    public List<Review> getUserReviews(Long userId) {
        return reviewRepository.findByUserId(userId);
    }
}
