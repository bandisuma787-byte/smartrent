package com.smartrent.controller;

import com.smartrent.service.SavedPropertyService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/saved")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class SavedPropertyController {

    @Autowired
    private SavedPropertyService savedPropertyService;

    @PostMapping("/toggle")
    public ResponseEntity<?> toggleSaved(
            @RequestParam Long userId,
            @RequestParam Long propertyId) {
        return ResponseEntity.ok(savedPropertyService.toggleSaved(userId, propertyId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserSaved(@PathVariable Long userId) {
        return ResponseEntity.ok(savedPropertyService.getUserSaved(userId));
    }
}
