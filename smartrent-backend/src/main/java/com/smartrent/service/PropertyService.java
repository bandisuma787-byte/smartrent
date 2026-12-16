
package com.smartrent.service;

import com.smartrent.dto.PropertyRequest;
import com.smartrent.entity.Property;
import com.smartrent.entity.User;
import com.smartrent.repository.PropertyRepository;
import com.smartrent.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PropertyService {

    @Autowired
    private PropertyRepository propertyRepository;

    @Autowired
    private UserRepository userRepository;

    public Property addProperty(PropertyRequest request, Long ownerId) {

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Owner not found"));

        if (!"OWNER".equals(owner.getRole())) {
            throw new IllegalArgumentException("Only owners can add properties");
        }

        Property property = new Property();

        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setPropertyType(request.getPropertyType());
        property.setAddress(request.getAddress());
        property.setArea(request.getArea());
        property.setCity(request.getCity() == null
                ? "Bengaluru" : request.getCity());
        property.setRent(request.getRent());
        property.setBhk(request.getBhk());
        property.setBathrooms(request.getBathrooms());
        property.setAreaInSqft(request.getAreaInSqft());
        property.setFurnishing(request.getFurnishing());
        property.setImageUrl(request.getImageUrl());
        property.setAvailableFrom(request.getAvailableFrom());
        property.setNearMetro(Boolean.TRUE.equals(request.getNearMetro()));
        property.setNearBusStop(Boolean.TRUE.equals(request.getNearBusStop()));
        property.setSecurityDeposit(request.getSecurityDeposit());
        property.setAmenities(request.getAmenities());
        property.setLatitude(request.getLatitude());
        property.setLongitude(request.getLongitude());
        if (request.getAvailabilityStatus() != null && !request.getAvailabilityStatus().isBlank()) {
            property.setAvailabilityStatus(request.getAvailabilityStatus().toUpperCase());
        }
        property.setOwner(owner);

        return propertyRepository.save(property);
    }

    public List<Property> getAllProperties() {
        return propertyRepository.findAll();
    }

    public Property getPropertyById(Long id) {

        return propertyRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Property not found"));
    }

    public Property updateProperty(Long id, PropertyRequest request) {

        Property property = getPropertyById(id);

        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setPropertyType(request.getPropertyType());
        property.setAddress(request.getAddress());
        property.setArea(request.getArea());
        property.setCity(request.getCity() == null || request.getCity().isBlank() ? property.getCity() : request.getCity());
        property.setRent(request.getRent());
        property.setBhk(request.getBhk());
        property.setBathrooms(request.getBathrooms());
        property.setAreaInSqft(request.getAreaInSqft());
        property.setFurnishing(request.getFurnishing());
        property.setImageUrl(request.getImageUrl());
        property.setAvailableFrom(request.getAvailableFrom());
        property.setNearMetro(Boolean.TRUE.equals(request.getNearMetro()));
        property.setNearBusStop(Boolean.TRUE.equals(request.getNearBusStop()));
        property.setSecurityDeposit(request.getSecurityDeposit());
        property.setAmenities(request.getAmenities());
        property.setLatitude(request.getLatitude());
        property.setLongitude(request.getLongitude());
        if (request.getAvailabilityStatus() != null && !request.getAvailabilityStatus().isBlank()) {
            property.setAvailabilityStatus(request.getAvailabilityStatus().toUpperCase());
        }

        return propertyRepository.save(property);
    }

    public void deleteProperty(Long id) {

        Property property = getPropertyById(id);

        propertyRepository.delete(property);
    }

    public List<Property> searchByArea(String area) {
        return propertyRepository.findByAreaContainingIgnoreCase(area);
    }

    public List<Property> searchByType(String type) {
        return propertyRepository.findByPropertyTypeIgnoreCase(type);
    }

    public List<Property> searchByRent(Double min, Double max) {
        return propertyRepository.findByRentBetween(min, max);
    }

    public List<Property> searchByBhk(Integer bhk) {
        return propertyRepository.findByBhk(bhk);
    }

    public List<Property> getOwnerProperties(Long ownerId) {
        return propertyRepository.findByOwnerId(ownerId);
    }
}
