package com.smartrent.repository;

import com.smartrent.entity.SavedProperty;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedPropertyRepository extends JpaRepository<SavedProperty, Long> {

    List<SavedProperty> findByUserId(Long userId);

    Optional<SavedProperty> findByUserIdAndPropertyId(Long userId, Long propertyId);
}
