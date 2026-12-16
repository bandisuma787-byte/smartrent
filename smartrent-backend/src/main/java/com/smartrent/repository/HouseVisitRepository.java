
package com.smartrent.repository;

import com.smartrent.entity.HouseVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HouseVisitRepository extends JpaRepository<HouseVisit, Long> {

    List<HouseVisit> findByTenantId(Long tenantId);

    List<HouseVisit> findByPropertyOwnerId(Long ownerId);

    List<HouseVisit> findByStatus(String status);

}
