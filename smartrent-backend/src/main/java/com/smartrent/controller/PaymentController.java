
package com.smartrent.controller;

import com.smartrent.service.PaymentService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create")
    public ResponseEntity<?> createPayment(
            @RequestParam Long bookingId,
            @RequestParam Double amount,
            @RequestParam String method) {

        return ResponseEntity.ok(
                paymentService.createPayment(bookingId, amount, method));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updatePaymentStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return ResponseEntity.ok(
                paymentService.updatePaymentStatus(id, status));
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<?> getBookingPayments(
            @PathVariable Long bookingId) {

        return ResponseEntity.ok(
                paymentService.getBookingPayments(bookingId));
    }
}
