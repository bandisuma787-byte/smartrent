
package com.smartrent.service;

import com.smartrent.entity.User;
import com.smartrent.entity.Property;
import com.smartrent.entity.Complaint;

import com.smartrent.repository.UserRepository;
import com.smartrent.repository.PropertyRepository;
import com.smartrent.repository.ComplaintRepository;
import com.smartrent.repository.BookingRepository;
import com.smartrent.repository.PaymentRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PropertyRepository propertyRepository;

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    public Map<String, Long> getDashboardStatistics() {

        Map<String, Long> statistics = new HashMap<>();

        statistics.put("totalUsers", userRepository.count());
        statistics.put("totalProperties", propertyRepository.count());
        statistics.put("totalBookings", bookingRepository.count());
        statistics.put("totalPayments", paymentRepository.count());
        statistics.put("totalComplaints", complaintRepository.count());

        return statistics;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<Property> getAllProperties() {
        return propertyRepository.findAll();
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public User verifyOwner(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (!"OWNER".equals(user.getRole())) {
            throw new IllegalArgumentException("User is not an owner");
        }

        user.setVerified(true);

        return userRepository.save(user);
    }

    public Property verifyProperty(Long propertyId) {

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Property not found"));

        property.setVerified(true);

        return propertyRepository.save(property);
    }

    public Complaint updateComplaint(
            Long complaintId, String status, String response) {

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Complaint not found"));

        complaint.setStatus(status);
        complaint.setAdminResponse(response);

        return complaintRepository.save(complaint);
    }

    public void deleteUser(Long userId) {
        userRepository.deleteById(userId);
    }
}
