

package com.smartrent.service;

import com.smartrent.entity.Booking;
import com.smartrent.entity.Payment;
import com.smartrent.repository.BookingRepository;
import com.smartrent.repository.PaymentRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private BookingRepository bookingRepository;

    public Payment createPayment(Long bookingId, Double amount, String method) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Booking not found"));

        if (!"APPROVED".equals(booking.getStatus())) {
            throw new IllegalArgumentException("Booking is not approved");
        }

        if (amount == null || amount <= 0 ||
                !amount.equals(booking.getRentAmount())) {
            throw new IllegalArgumentException("Invalid payment amount");
        }

        Payment payment = new Payment();

        payment.setBooking(booking);
        payment.setAmount(amount);
        payment.setPaymentMethod(method);

        // Demo record only. No real money is transferred.
        payment.setTransactionId("DEMO-" + UUID.randomUUID());
        payment.setReceiptNumber("SR-" + UUID.randomUUID());
        payment.setPaymentStatus("PENDING");
        payment.setPaymentDate(LocalDateTime.now());

        return paymentRepository.save(payment);
    }

    public Payment updatePaymentStatus(Long id, String status) {

        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Payment not found"));

        if (!List.of("PENDING", "SUCCESS", "FAILED", "REFUNDED")
                .contains(status.toUpperCase())) {
            throw new IllegalArgumentException("Invalid payment status");
        }

        payment.setPaymentStatus(status.toUpperCase());

        if ("SUCCESS".equalsIgnoreCase(status)) {
            payment.getBooking().setPaymentStatus("PAID");
            bookingRepository.save(payment.getBooking());
        }

        return paymentRepository.save(payment);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public List<Payment> getBookingPayments(Long bookingId) {
        return paymentRepository.findByBookingId(bookingId);
    }
}
