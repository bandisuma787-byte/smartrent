
package com.smartrent.controller;

import com.smartrent.dto.PropertyRequest;
import com.smartrent.service.PropertyService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "http://localhost:5173")
public class PropertyController {

    @Autowired
    private PropertyService propertyService;

    @PostMapping("/add/{ownerId}")
    public ResponseEntity<?> addProperty(
            @PathVariable Long ownerId,
            @RequestBody PropertyRequest request) {

        return ResponseEntity.ok(
                propertyService.addProperty(request, ownerId));
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllProperties() {
        return ResponseEntity.ok(propertyService.getAllProperties());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProperty(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getPropertyById(id));
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateProperty(
            @PathVariable Long id,
            @RequestBody PropertyRequest request) {

        return ResponseEntity.ok(
                propertyService.updateProperty(id, request));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteProperty(@PathVariable Long id) {

        propertyService.deleteProperty(id);

        return ResponseEntity.ok("Property deleted successfully");
    }

    @GetMapping("/search/area")
    public ResponseEntity<?> searchByArea(@RequestParam String area) {
        return ResponseEntity.ok(propertyService.searchByArea(area));
    }

    @GetMapping("/search/type")
    public ResponseEntity<?> searchByType(@RequestParam String type) {
        return ResponseEntity.ok(propertyService.searchByType(type));
    }

    @GetMapping("/search/rent")
    public ResponseEntity<?> searchByRent(
            @RequestParam Double min,
            @RequestParam Double max) {

        return ResponseEntity.ok(propertyService.searchByRent(min, max));
    }

    @GetMapping("/search/bhk")
    public ResponseEntity<?> searchByBhk(@RequestParam Integer bhk) {
        return ResponseEntity.ok(propertyService.searchByBhk(bhk));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<?> getOwnerProperties(
            @PathVariable Long ownerId) {

        return ResponseEntity.ok(
                propertyService.getOwnerProperties(ownerId));
    }
}
