
package com.smartrent.service;

import com.smartrent.dto.BookingRequest;
import com.smartrent.entity.Booking;
import com.smartrent.entity.Property;
import com.smartrent.entity.User;
import com.smartrent.repository.BookingRepository;
import com.smartrent.repository.PropertyRepository;
import com.smartrent.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    @Autowired
    private NotificationService notificationService;

    public Booking createBooking(BookingRequest request) {

        User tenant = userRepository.findById(request.getTenantId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Tenant not found"));

        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Property not found"));

        if (!"TENANT".equals(tenant.getRole())) {
            throw new IllegalArgumentException("Only tenants can book properties");
        }

        if (!"AVAILABLE".equalsIgnoreCase(property.getAvailabilityStatus())) {
            throw new IllegalArgumentException("Property is not available");
        }

        if (request.getMoveInDate() == null ||
                request.getMoveInDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Invalid move-in date");
        }

        Booking booking = new Booking();

        booking.setTenant(tenant);
        booking.setProperty(property);
        booking.setBookingDate(LocalDate.now());
        booking.setMoveInDate(request.getMoveInDate());
        booking.setRentAmount(property.getRent());
        booking.setStatus("PENDING");
        booking.setPaymentStatus("PENDING");

        Booking saved = bookingRepository.save(booking);
        notificationService.sendNotification(
                property.getOwner().getId(),
                "New Booking Request",
                tenant.getName() + " requested to book " + property.getTitle() + " (Move-in: " + request.getMoveInDate() + ").",
                "BOOKING"
        );
        return saved;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<Booking> getTenantBookings(Long tenantId) {
        return bookingRepository.findByTenantId(tenantId);
    }

    public List<Booking> getOwnerBookings(Long ownerId) {
        return bookingRepository.findByPropertyOwnerId(ownerId);
    }

    public Booking updateBookingStatus(Long id, String status) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Booking not found"));

        if (!List.of("PENDING", "APPROVED", "REJECTED", "CANCELLED")
                .contains(status.toUpperCase())) {
            throw new IllegalArgumentException("Invalid booking status");
        }

        booking.setStatus(status.toUpperCase());

        Booking saved = bookingRepository.save(booking);
        notificationService.sendNotification(
                booking.getTenant().getId(),
                "Booking " + saved.getStatus(),
                "Your booking for " + booking.getProperty().getTitle() + " is now " + saved.getStatus() + ".",
                "BOOKING"
        );
        return saved;
    }
}
