
package com.smartrent.repository;

import com.smartrent.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {

    List<Property> findByAreaContainingIgnoreCase(String area);

    List<Property> findByPropertyTypeIgnoreCase(String propertyType);

    List<Property> findByRentBetween(Double minRent, Double maxRent);

    List<Property> findByBhk(Integer bhk);

    List<Property> findByOwnerId(Long ownerId);

    List<Property> findByAvailabilityStatus(String status);

    List<Property> findByCityIgnoreCase(String city);

}
