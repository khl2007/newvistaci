
# VistaView Mobile App REST API Documentation

This document provides instructions and examples for interacting with the VistaView backend API. It's designed for use by mobile app developers (Android/iOS).

## Authentication

All requests to the API must include a valid API key in the `X-API-Key` header.

`X-API-Key: YOUR_SECRET_API_KEY`

Requests without a valid key will be rejected with a `401 Unauthorized` status code.

## Endpoints

---

### 1. Get Cinemas

Retrieves a list of all enabled cinemas.

- **URL**: `/api/cinemas`
- **Method**: `GET`
- **Headers**:
  - `X-API-Key`: Your API Key

#### Success Response (200 OK)

```json
[
  {
    "id": "1000",
    "name": "Grand Al Andalus",
    "nameAlt": "جراند الأندلس",
    "city": "Jeddah"
  },
  {
    "id": "1001",
    "name": "Grand Red Sea",
    "nameAlt": "جراند البحر الأحمر",
    "city": "Jeddah"
  }
]
```

---

### 2. Get Movies by Cinema

Retrieves a list of active movies for a specific cinema.

- **URL**: `/api/movies`
- **Method**: `GET`
- **Headers**:
  - `X-API-Key`: Your API Key
- **Query Parameters**:
  - `cinemaId` (string, required): The ID of the cinema.

#### Example Request

`GET /api/movies?cinemaId=1000`

#### Success Response (200 OK)

```json
[
  {
    "id": "HO00003204",
    "title": {
      "en": "DUNE: PART TWO",
      "ar": "DUNE: PART TWO"
    },
    "posterUrl": "https://media.optculture.com/1000/1000/1000-20240306103641-0.jpg",
    "rating": "R15",
    "duration": "2h 46m"
  }
]
```

---

### 3. Get Movie Details

Retrieves detailed information for a single movie, including all its showtimes.

- **URL**: `/api/movies/:movieId`
- **Method**: `GET`
- **Headers**:
  - `X-API-Key`: Your API Key
- **URL Parameters**:
  - `movieId` (string, required): The ID of the movie.

#### Example Request

`GET /api/movies/HO00003204`

#### Success Response (200 OK)

```json
{
  "id": "HO00003204",
  "cinemaId": "1000",
  "title": { "en": "DUNE: PART TWO", "ar": "DUNE: PART TWO" },
  "posterUrl": "https://media.optculture.com/1000/1000/1000-20240306103641-0.jpg",
  "rating": "R15",
  "duration": "2h 46m",
  "description": { "en": "Synopsis here...", "ar": "ملخص الفيلم..." },
  "genre": { "en": "Action, Adventure", "ar": "أكشن، مغامرة" },
  "actors": { "en": ["Timothée Chalamet", "Zendaya"], "ar": ["تيموثي شالاميت", "زيندايا"] },
  "trailerUrl": "https://www.youtube.com/watch?v=...&",
  "status": "active",
  "showtimes": [
    {
      "id": "1000001859",
      "date": "2024-05-28T21:00:00.000Z",
      "time": "12:00",
      "availableSeats": 118
    },
    {
      "id": "1000001860",
      "date": "2024-05-28T21:00:00.000Z",
      "time": "15:00",
      "availableSeats": 120
    }
  ]
}
```

---

### 4. Get Seating Layout

Retrieves the seating plan for a specific showtime.

- **URL**: `/api/showtimes/:showtimeId/seating`
- **Method**: `GET`
- **Headers**:
  - `X-API-Key`: Your API Key
- **URL Parameters**:
  - `showtimeId` (string, required): The ID of the showtime.

#### Success Response (200 OK)

Returns a detailed `SeatingLayout` object. The structure is complex but contains all necessary information to render the seat map.

```json
{
  "areas": [
    {
      "name": "Standard",
      "rows": [
        [
          {
            "id": "A-1",
            "row": "A",
            "number": 1,
            "status": "available",
            "type": "normal",
            "price": 75,
            "ticketTypeCode": "0001",
            "vistaPosition": { "areaNumber": 1, "rowIndex": 0, "columnIndex": 0 }
          },
          // ... more seats in row A
        ],
        // ... more rows
      ]
    }
  ]
}
```

---
