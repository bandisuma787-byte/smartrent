
package com.smartrent.service;

import com.smartrent.entity.HouseVisit;
import com.smartrent.entity.Property;
import com.smartrent.entity.User;
import com.smartrent.repository.HouseVisitRepository;
import com.smartrent.repository.PropertyRepository;
import com.smartrent.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class HouseVisitService {

    @Autowired
    private HouseVisitRepository visitRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    @Autowired
    private NotificationService notificationService;

    public HouseVisit bookVisit(
            Long tenantId,
            Long propertyId,
            LocalDate visitDate,
            String visitTime) {

        User tenant = userRepository.findById(tenantId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Tenant not found"));

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Property not found"));

        if (!"TENANT".equals(tenant.getRole())) {
            throw new IllegalArgumentException("Only tenants can book visits");
        }

        if (visitDate == null || visitDate.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Invalid visit date");
        }

        HouseVisit visit = new HouseVisit();

        visit.setTenant(tenant);
        visit.setProperty(property);
        visit.setVisitDate(visitDate);
        visit.setVisitTime(visitTime);
        visit.setStatus("PENDING");

        HouseVisit saved = visitRepository.save(visit);
        notificationService.sendNotification(
                property.getOwner().getId(),
                "New House Visit Request",
                tenant.getName() + " requested a visit for " + property.getTitle() + " on " + visitDate + " at " + visitTime + ".",
                "VISIT"
        );
        return saved;
    }

    public List<HouseVisit> getTenantVisits(Long tenantId) {
        return visitRepository.findByTenantId(tenantId);
    }

    public List<HouseVisit> getOwnerVisits(Long ownerId) {
        return visitRepository.findByPropertyOwnerId(ownerId);
    }

    public HouseVisit updateVisitStatus(Long id, String status) {

        HouseVisit visit = visitRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Visit not found"));

        if (!List.of("PENDING", "APPROVED", "REJECTED", "CANCELLED")
                .contains(status.toUpperCase())) {
            throw new IllegalArgumentException("Invalid visit status");
        }

        visit.setStatus(status.toUpperCase());

        HouseVisit saved = visitRepository.save(visit);
        notificationService.sendNotification(
                visit.getTenant().getId(),
                "Visit " + saved.getStatus(),
                "Your visit for " + visit.getProperty().getTitle() + " on " + visit.getVisitDate() + " is " + saved.getStatus() + ".",
                "VISIT"
        );
        return saved;
    }
}
