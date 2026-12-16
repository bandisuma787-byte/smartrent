
package com.smartrent.controller;

import com.smartrent.service.ComplaintService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "http://localhost:5173")
public class ComplaintController {

    @Autowired
    private ComplaintService complaintService;

    @PostMapping("/create")
    public ResponseEntity<?> createComplaint(
            @RequestParam Long userId,
            @RequestParam String subject,
            @RequestParam String description,
            @RequestParam String category) {

        return ResponseEntity.ok(
                complaintService.createComplaint(
                        userId, subject, description, category));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserComplaints(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                complaintService.getUserComplaints(userId));
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllComplaints() {
        return ResponseEntity.ok(
                complaintService.getAllComplaints());
    }
}
