
package com.smartrent.controller;

import com.smartrent.dto.BookingRequest;
import com.smartrent.service.BookingService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping("/create")
    public ResponseEntity<?> createBooking(
            @RequestBody BookingRequest request) {

        return ResponseEntity.ok(
                bookingService.createBooking(request));
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<?> getTenantBookings(
            @PathVariable Long tenantId) {

        return ResponseEntity.ok(
                bookingService.getTenantBookings(tenantId));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<?> getOwnerBookings(
            @PathVariable Long ownerId) {

        return ResponseEntity.ok(
                bookingService.getOwnerBookings(ownerId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return ResponseEntity.ok(
                bookingService.updateBookingStatus(id, status));
    }
}
