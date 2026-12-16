package com.smartrent.service;

import com.smartrent.entity.Property;
import com.smartrent.entity.SavedProperty;
import com.smartrent.entity.User;
import com.smartrent.repository.PropertyRepository;
import com.smartrent.repository.SavedPropertyRepository;
import com.smartrent.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class SavedPropertyService {

    @Autowired
    private SavedPropertyRepository savedPropertyRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    public Map<String, Object> toggleSaved(Long userId, Long propertyId) {
        Optional<SavedProperty> existing =
                savedPropertyRepository.findByUserIdAndPropertyId(userId, propertyId);

        if (existing.isPresent()) {
            savedPropertyRepository.delete(existing.get());
            return Map.of("saved", false, "propertyId", propertyId);
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalArgumentException("Property not found"));

        SavedProperty entry = new SavedProperty();
        entry.setUser(user);
        entry.setProperty(property);
        savedPropertyRepository.save(entry);

        return Map.of("saved", true, "propertyId", propertyId);
    }

    public List<SavedProperty> getUserSaved(Long userId) {
        return savedPropertyRepository.findByUserId(userId);
    }
}
