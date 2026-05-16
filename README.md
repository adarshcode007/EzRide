# EzRide: Real-Time Cab & Bus Booking System

EzRide is a unified transportation platform designed to bridge the gap between rural and urban areas. It provides a seamless booking experience for direct buses, on-demand cabs, and intelligent hybrid routes, featuring real-time GPS tracking and live map visualization.

## 🚀 Overview

The system addresses transportation connectivity by allowing users to find the best way to travel between any two locations. If a direct bus isn't available, the system intelligently suggests a **Hybrid Route** (e.g., Cab from Village A to Bus Hub B, then a Bus from Hub B to City C).

---

## 🏗️ System Architecture

- **Backend:** Laravel 11 / PHP 8.2+
- **Real-Time Layer:** Laravel Reverb (WebSocket Server) + Laravel Echo
- **Frontend:** React (Inertia.js) + Tailwind CSS
- **Maps:** Google Maps JavaScript API (Advanced Markers)
- **Database:** SQLite (Local Dev) / PostgreSQL (Production)
- **State Management:** React Hooks
- **Communication:** Axios (with CSRF hardening & auto-refresh)

---

## ✨ Key Features

### 📍 Real-Time Journey Tracking
- **Live Maps:** Passengers can track their active rides in real-time using an integrated Google Maps view.
- **GPS Synchronization:** Drivers share their live coordinates automatically once a trip starts.
- **Instant Updates:** Ride status changes and vehicle movements are broadcasted instantly via WebSockets (Reverb).

### 💳 Integrated Wallet & Incentives
- **Signup Bonus:** New Passengers receive **₹5,000** automatically upon registration.
- **Driver Wallet:** Drivers start with **₹500** and receive instant payouts upon trip completion.
- **Seamless Payments:** One-click booking with automatic deductions and instant refunds for cancellations.

### 🚌 Multi-Modal Transportation
- **Unified Search:** Search for buses and cabs by source, destination, and date.
- **Hybrid Routing:** Smart suggestions for multi-leg journeys when direct transport is unavailable.
- **Interactive Seat Maps:** Real-time bus seat occupancy and selection.

---

## 👥 User Roles & Dashboards

### 1. Passenger Dashboard
- **Live Journey Tracking:** A dedicated section appears automatically when a ride is "Started".
- **Unified Search:** Real-time filtering (Busy cabs are automatically excluded from search results).
- **Booking Management:** Track and cancel bookings with real-time status updates.

### 2. Bus Operator Dashboard
- **Trip Lifecycle:** "Start Trip" activates GPS tracking and locks bookings.
- **Live Seat Map:** Monitor passenger occupancy in real-time.
- **Earnings:** Track revenue and process trip completions.

### 3. Cab Driver Dashboard
- **Ride Requests:** Real-time notifications for incoming passenger requests.
- **GPS Toggle:** Automated location broadcasting while a ride is active.
- **Quick Actions:** Managed through a responsive interface (Accept -> Start -> End).

---

## 🛠️ Technical Implementation Details

### CSRF & Session Hardening
- **Extended Sessions:** Session lifetime increased to **1 week (10080 minutes)** to prevent frequent "419 Page Expired" errors.
- **Axios Interceptor:** A custom frontend interceptor automatically reloads the page on 419 errors to silently refresh CSRF tokens.
- **Cookie Security:** Defaults optimized for local development (`SESSION_SECURE_COOKIE=false`).

### Real-Time Infrastructure
- **Laravel Reverb:** High-performance WebSocket server configured for 127.0.0.1 binding.
- **Private Channels:** Cab tracking uses authenticated private channels to ensure only the assigned passenger and driver see the location.
- **Public Channels:** Bus tracking uses public trip-specific channels for all booked passengers.

---

## 🚦 Getting Started

1. **Install Dependencies:**
   ```bash
   composer install
   npm install
   ```
2. **Environment Setup:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   **Important:** Add your Google Maps Key to `.env`:
   ```env
   VITE_GOOGLE_MAPS_API_KEY=your_key_here
   ```

3. **Database Initialization:**
   ```bash
   php artisan migrate:fresh --seed --seeder=TransportSeeder
   ```

4. **Start Background Services:**
   You need **three** terminal windows running:
   - **App:** `php artisan serve`
   - **Real-time:** `php artisan reverb:start`
   - **Queue:** `php artisan queue:work`

5. **Build Assets:**
   ```bash
   npm run build # Or npm run dev
   ```

---

## 🧪 Default Test Accounts
- **Admin:** `admin@example.com` / `password`
- **Bus Operator:** `op1@example.com` / `password`
- **Cab Driver:** `driver1@example.com` / `password`
- **Passenger:** `passenger1@example.com` / `password`
