# Vista Cinema API Integration Plan

This document outlines the plan for integrating the Vista Cinema API into the Grand Cinemas application. The current implementation uses mock data, and this plan details the API endpoints that will replace the mock data functions.

The official Vista API documentation can be found here: [https://connect.lookcinemas.com/WSVistaWebClient/api-docs/general/introduction](https://connect.lookcinemas.com/WSVistaWebClient/api-docs/general/introduction)

---

## 1. Get List of Movies (Home Page)

- **Current Mock Function:** `getMovies()` in `src/lib/mock-data.ts`.
- **Vista API Endpoint:** `GET /api/schedule/films`
- **Purpose:** To fetch the list of all movies currently showing at a specific cinema for a given date range. This will replace the static movie list on the home page.
- **Key Parameters:**
    - `cinemaId`: The unique identifier for the cinema (e.g., '1000').
    - `optional_SessionDate`: The date for which to fetch the schedule.
- **Implementation:** Create a service function that calls this endpoint and transforms the response into the `Movie[]` format our application uses.

---

## 2. Get Movie Details & Showtimes (Movie Detail Page)

- **Current Mock Functions:** `getMovieById()`, `getShowtimesForMovie()`.
- **Vista API Endpoint:** `GET /api/film/details`
- **Purpose:** To retrieve detailed information about a specific movie, including its poster, description, rating, cast, and a list of its showtimes.
- **Key Parameters:**
    - `cinemaId`: The ID of the cinema.
    - `filmId`: The ID of the movie selected by the user.
- **Implementation:** When a user clicks a movie poster, we will call this endpoint using the movie's ID. The response will populate the movie detail page with all necessary information, including the showtimes.

---

## 3. Get Seating Layout (Seat Selection Page)

- **Current Mock Function:** `getSeatingLayout()`.
- **Vista API Endpoint:** `GET /api/seat-layout/seats`
- **Purpose:** To fetch the visual seating chart for a specific showtime. This includes the position of each seat, its status (available, unavailable), and its type (Standard, VIP).
- **Key Parameters:**
    - `cinemaId`: The ID of the cinema.
    - `sessionId`: The ID of the specific showtime selected by the user.
- **Implementation:** This will be called when the user navigates to the seat selection page. The data will be used to render the interactive seat map.

---

## 4. Add Seats to Order (Booking Process)

- **Vista API Endpoint:** `POST /api/order/add-tickets`
- **Purpose:** To temporarily reserve the seats selected by the user. This is the first step in creating an order. The API returns an order object that will be used in subsequent steps.
- **Key Parameters:**
    - `cinemaId`
    - `sessionId`
    - `userSessionId`: A unique ID for the user's booking session.
    - `tickets`: An array of selected seat IDs.
- **Implementation:** After the user clicks "Continue" on the seat selection page, we will call this endpoint.

---

## 5. Finalize Booking (Payment and Confirmation)

- **Vista API Endpoint:** `POST /api/order/payment`
- **Purpose:** To process the payment and finalize the booking. This endpoint would typically integrate with a payment gateway.
- **Key Parameters:**
    - `userSessionId`: The ID for the user's booking session.
    - `paymentInfo`: An object containing payment details (e.g., credit card info, payment gateway token).
- **Implementation:** This is the final step in the booking flow. A successful response confirms the booking, and we would then display a confirmation page to the user.

---
