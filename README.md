# TransConnect: Real-Time Cab & Bus Booking System

TransConnect is a unified transportation platform designed to bridge the gap between rural and urban areas. It provides a seamless booking experience for direct buses, on-demand cabs, and intelligent hybrid routes.

## 🚀 Overview

The system addresses transportation connectivity by allowing users to find the best way to travel between any two locations. If a direct bus isn't available, the system intelligently suggests a **Hybrid Route** (e.g., Cab from Village A to Bus Hub B, then a Bus from Hub B to City C).

---

## 🏗️ System Architecture

- **Framework:** Laravel 11
- **Frontend:** React (Inertia.js) + Tailwind CSS
- **Database:** SQLite (Local Dev) / PostgreSQL (Production)
- **State Management:** React Hooks
- **Communication:** Axios (with CSRF protection)

---

## 👥 User Roles & Dashboards

### 1. Passenger Dashboard
The central hub for travelers to manage their journeys.
- **Unified Search:** Search for buses and cabs by source, destination, and date.
- **Seat Selection:** Interactive seat map for bus bookings with real-time occupancy.
- **Hybrid Booking:** One-click booking for multi-modal trips.
- **Wallet System:** Integrated wallet for seamless payments and instant refunds on cancellation.
- **Booking History:** Track status (Pending, Confirmed, Started, Completed, Cancelled).

### 2. Bus Operator (Driver) Dashboard
Focuses on vehicle management and passenger logistics.
- **Availability Management:** Set starting location, serviceable destinations, and available dates.
- **Live Seat Map:** Visual representation of bus occupancy to monitor bookings.
- **Trip Lifecycle:** "Start Trip" to lock bookings and "End Trip" to process payouts.
- **Earnings Wallet:** Track revenue from completed journeys.

### 3. Cab Driver Dashboard
Real-time request management for on-demand rides.
- **Ride Requests:** Accept or reject incoming passenger requests.
- **Active Rides:** Manage current trip progress (Assigned -> Started -> Completed).
- **Location Sync:** Update availability status for nearby passenger searches.
- **Automatic Payouts:** Fares are instantly added to the driver wallet upon ride completion.

### 4. Admin Dashboard
System-wide oversight and analytics.
- **User Overview:** Monitor passenger and driver growth.
- **Global Stats:** Track total bookings, active vehicles, and system-wide revenue.
- **Activity Monitoring:** View recent bookings and system status.

---

## 🔄 Core Application Flows

### Direct Bus Booking
1. Passenger searches for a route.
2. Selects a bus and opens the interactive **Seat Selector**.
3. Picks seats and confirms booking.
4. Wallet balance is deducted, and seats are marked as occupied in the Operator dashboard.

### On-Demand Cab Booking
1. Passenger searches for a location where no bus is scheduled.
2. Nearby available cabs are displayed with fare estimates.
3. Passenger requests a cab; the driver receives a notification in their dashboard.
4. Upon acceptance, the ride is assigned.

### Intelligent Hybrid Flow
1. **Detection:** System detects no direct bus from Source A to Destination C.
2. **Pathfinding:** Finds a Hub B that has a bus to C and a cab available from A to B.
3. **Combined Booking:** Passenger books both. The system creates a Cab Booking for the first leg and a Bus Booking for the second leg.
4. **Coordination:** Both drivers are notified of their respective parts of the journey.

---

## 🛠️ Technical Implementation Details

### CSRF & Security
- The application uses a custom-configured Axios instance to handle Laravel's CSRF protection.
- Meta tags in the root `app.blade.php` sync security tokens with the React frontend.

### Session Management
- Configured to use `file` based sessions to ensure stability during database migrations and seeder updates.

### Relationships
- **Booking Model:** Polymorphic-style handling of Bus, Cab, and Hybrid types.
- **BusBooking:** Supports multi-seat reservations linked to a single parent booking.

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
3. **Database Initialization:**
   ```bash
   php artisan migrate:fresh --seed --seeder=TransportSeeder
   ```
4. **Run the Application:**
   ```bash
   php artisan serve
   npm run dev
   ```

---

## 🧪 Default Test Accounts
- **Admin:** `admin@example.com` / `password`
- **Bus Operator:** `op1@example.com` / `password`
- **Cab Driver:** `driver1@example.com` / `password`
- **Passenger:** `passenger1@example.com` / `password`
