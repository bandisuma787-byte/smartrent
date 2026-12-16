# SmartRent — Full-Stack Rental Platform

SmartRent is a full-stack house & apartment rental platform for Bengaluru built with **Spring Boot 3 (Java 21)**, **MySQL**, and **React + Vite + Leaflet**.

## Project Structure

- `smartrent-backend/` — Spring Boot REST API (JWT auth, Spring Security, JPA/Hibernate, MySQL)
- `smartrent-frontend/` — React + Vite frontend with interactive Bangalore map and Tenant/Owner dashboards

## Key Features

- **Authentication & Profiles**: JWT-based Login & Registration for Tenants and Property Owners, plus profile editing.
- **Property Discovery & Interactive Map**: Search and filter by area, property type, BHK, and budget; interactive Leaflet map across Bengaluru localities.
- **Property Details Modal**: Click **View Details** on any card or map marker to inspect full specs, amenities, proximity badges, owner contact, and reviews.
- **Tenant Dashboard**: Explore houses, schedule house visits, request bookings, save favorite properties, pay rent (demo UPI receipt flow), chat with owners, file complaints, and track notifications.
- **Owner Dashboard**: Add/Edit/Delete properties, review & approve/reject booking and visit requests, view tenant details, track rent receipts, and chat with tenants.

## Running Locally

### 1. Backend (`smartrent-backend`)
Configure MySQL credentials in `smartrent-backend/src/main/resources/application.properties` and run:
```bash
cd smartrent-backend
./mvnw spring-boot:run
```
Backend runs on `http://localhost:8081`.

### 2. Frontend (`smartrent-frontend`)
```bash
cd smartrent-frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.
