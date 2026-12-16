
package com.smartrent.repository;

import com.smartrent.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByTenantId(Long tenantId);

    List<Booking> findByPropertyOwnerId(Long ownerId);

    List<Booking> findByStatus(String status);

}
