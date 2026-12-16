
package com.smartrent.controller;

import com.smartrent.service.AdminService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class Admincontroller {

    @Autowired
    private AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard() {
        return ResponseEntity.ok(
                adminService.getDashboardStatistics());
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/properties")
    public ResponseEntity<?> getAllProperties() {
        return ResponseEntity.ok(adminService.getAllProperties());
    }

    @GetMapping("/complaints")
    public ResponseEntity<?> getAllComplaints() {
        return ResponseEntity.ok(adminService.getAllComplaints());
    }

    @PutMapping("/verify-owner/{userId}")
    public ResponseEntity<?> verifyOwner(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                adminService.verifyOwner(userId));
    }

    @PutMapping("/verify-property/{propertyId}")
    public ResponseEntity<?> verifyProperty(
            @PathVariable Long propertyId) {

        return ResponseEntity.ok(
                adminService.verifyProperty(propertyId));
    }

    @PutMapping("/complaint/{complaintId}")
    public ResponseEntity<?> updateComplaint(
            @PathVariable Long complaintId,
            @RequestParam String status,
            @RequestParam String response) {

        return ResponseEntity.ok(
                adminService.updateComplaint(
                        complaintId, status, response));
    }

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long userId) {

        adminService.deleteUser(userId);

        return ResponseEntity.ok("User deleted successfully");
    }
}
