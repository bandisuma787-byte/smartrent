package com.smartrent.config;

import com.smartrent.entity.Property;
import com.smartrent.entity.User;
import com.smartrent.repository.PropertyRepository;
import com.smartrent.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class SmartRentDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PasswordEncoder passwordEncoder;

    public SmartRentDataSeeder(
            UserRepository userRepository,
            PropertyRepository propertyRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        User demoOwner = userRepository.findByEmail("owner@smartrent.com")
                .orElseGet(() -> {
                    User owner = new User();
                    owner.setName("Rajesh Kumar");
                    owner.setEmail("owner@smartrent.com");
                    owner.setPassword(passwordEncoder.encode("owner123"));
                    owner.setPhone("9876543210");
                    owner.setRole("OWNER");
                    owner.setAddress("Indiranagar, Bengaluru");
                    owner.setVerified(true);
                    owner.setActive(true);
                    return userRepository.save(owner);
                });

        if (userRepository.findByEmail("tenant@smartrent.com").isEmpty()) {
            User tenant = new User();
            tenant.setName("Ananya Sharma");
            tenant.setEmail("tenant@smartrent.com");
            tenant.setPassword(passwordEncoder.encode("tenant123"));
            tenant.setPhone("9123456780");
            tenant.setRole("TENANT");
            tenant.setAddress("Koramangala, Bengaluru");
            tenant.setVerified(true);
            tenant.setActive(true);
            userRepository.save(tenant);
        }

        if (propertyRepository.count() == 0) {
            List<Property> seeds = List.of(
                    buildProperty(
                            "Modern 2BHK House",
                            "Spacious sunlit 2BHK with balcony, modular kitchen, and 24/7 power backup close to ITPL tech parks.",
                            "Apartment",
                            "ITPL Main Road, Whitefield",
                            "Whitefield",
                            18000.0, 50000.0, 2, 2, 1150.0, "Semi-Furnished",
                            "WiFi, Covered Parking, Power Backup, Lift, CCTV",
                            "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
                            true, true, 12.9698, 77.7500, demoOwner
                    ),
                    buildProperty(
                            "Luxury 3BHK Apartment",
                            "Gated community 3BHK overlooking landscaped gardens with clubhouse, gym, and swimming pool access.",
                            "Apartment",
                            "Phase 1, Electronic City",
                            "Electronic City",
                            28000.0, 80000.0, 3, 2, 1520.0, "Fully Furnished",
                            "Gym, Pool, Clubhouse, WiFi, 2 Car Parking, Security",
                            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
                            false, true, 12.8399, 77.6770, demoOwner
                    ),
                    buildProperty(
                            "Independent 2BHK Home",
                            "Quiet residential independent house with private terrace, solar water heater, and spacious rooms.",
                            "Independent House",
                            "Outer Ring Road, Marathahalli",
                            "Marathahalli",
                            22000.0, 60000.0, 2, 2, 1300.0, "Semi-Furnished",
                            "Private Terrace, Bike Parking, Borewell + Cauvery Water",
                            "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800",
                            false, true, 12.9591, 77.6974, demoOwner
                    ),
                    buildProperty(
                            "Cozy Studio Apartment",
                            "Compact fully furnished studio ideal for working professionals, walking distance from cafes and metro feeder.",
                            "Single Room",
                            "Sector 2, HSR Layout",
                            "HSR Layout",
                            12000.0, 30000.0, 1, 1, 520.0, "Fully Furnished",
                            "AC, Bed, Wardrobe, High-Speed WiFi, Washing Machine",
                            "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800",
                            true, true, 12.9116, 77.6389, demoOwner
                    ),
                    buildProperty(
                            "Premium Family House",
                            "Elegant 3BHK family residence in prime Koramangala with wooden flooring and dedicated study corner.",
                            "Independent House",
                            "4th Block, Koramangala",
                            "Koramangala",
                            25000.0, 75000.0, 3, 2, 1650.0, "Fully Furnished",
                            "Modular Kitchen, Study Room, Parking, Power Backup",
                            "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800",
                            true, true, 12.9352, 77.6245, demoOwner
                    ),
                    buildProperty(
                            "Metro-Side 2BHK Flat",
                            "Steps away from Indiranagar Metro Station, freshly painted with airy bedrooms and balcony view.",
                            "Apartment",
                            "100 Feet Road, Indiranagar",
                            "Indiranagar",
                            30000.0, 90000.0, 2, 2, 1200.0, "Semi-Furnished",
                            "Metro Access, Lift, Security, Balcony, Modular Kitchen",
                            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
                            true, true, 12.9784, 77.6408, demoOwner
                    )
            );
            propertyRepository.saveAll(seeds);
        }
    }

    private Property buildProperty(
            String title,
            String description,
            String type,
            String address,
            String area,
            Double rent,
            Double deposit,
            Integer bhk,
            Integer bathrooms,
            Double sqft,
            String furnishing,
            String amenities,
            String imageUrl,
            boolean nearMetro,
            boolean nearBusStop,
            double lat,
            double lng,
            User owner) {
        Property p = new Property();
        p.setTitle(title);
        p.setDescription(description);
        p.setPropertyType(type);
        p.setAddress(address);
        p.setArea(area);
        p.setCity("Bengaluru");
        p.setRent(rent);
        p.setSecurityDeposit(deposit);
        p.setBhk(bhk);
        p.setBathrooms(bathrooms);
        p.setAreaInSqft(sqft);
        p.setFurnishing(furnishing);
        p.setAmenities(amenities);
        p.setImageUrl(imageUrl);
        p.setAvailabilityStatus("AVAILABLE");
        p.setAvailableFrom(LocalDate.now());
        p.setNearMetro(nearMetro);
        p.setNearBusStop(nearBusStop);
        p.setVerified(true);
        p.setLatitude(lat);
        p.setLongitude(lng);
        p.setOwner(owner);
        return p;
    }
}
