
package com.smartrent.controller;

import com.smartrent.service.HouseVisitService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/visits")
@CrossOrigin(origins = "http://localhost:5173")
public class HouseVisitController {

    @Autowired
    private HouseVisitService visitService;

    @PostMapping("/book")
    public ResponseEntity<?> bookVisit(
            @RequestParam Long tenantId,
            @RequestParam Long propertyId,
            @RequestParam LocalDate visitDate,
            @RequestParam String visitTime) {

        return ResponseEntity.ok(
                visitService.bookVisit(
                        tenantId, propertyId, visitDate, visitTime));
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<?> getTenantVisits(
            @PathVariable Long tenantId) {

        return ResponseEntity.ok(
                visitService.getTenantVisits(tenantId));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<?> getOwnerVisits(
            @PathVariable Long ownerId) {

        return ResponseEntity.ok(
                visitService.getOwnerVisits(ownerId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return ResponseEntity.ok(
                visitService.updateVisitStatus(id, status));
    }
}
