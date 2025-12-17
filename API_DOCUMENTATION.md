# API Documentation

This document provides a simplified overview of the User API endpoints for frontend development.

## Base URL

All API endpoints are relative to the base URL configured in the application.

## Authentication

Endpoints marked with `Authorization: Required` need a JSON Web Token (JWT) to be passed in the request header.

**Header Format:**
`Authorization: Bearer <your_jwt_token>`

---

## Users API

This section covers endpoints related to user management.

### 1. Register a New User

-   **Description:** Creates a new user account.
-   **Method:** `POST`
-   **Endpoint:** `/users`
-   **Authorization:** Not Required

-   **Request Body:**

    ```json
    {
      "name": "John Doe",
      "email": "john.doe@example.com",
      "password": "yoursecurepassword"
    }
    ```

-   **Success Response (`201 Created`):**

    ```json
    {
      "status": "success",
      "message": "User registered successfully.",
      "data": {
        "user": {
          "id": "user-id-abc-123",
          "name": "John Doe",
          "email": "john.doe@example.com"
        },
        "token": "your_jwt_token"
      }
    }
    ```

### 2. User Login

-   **Description:** Authenticates a user and provides a JWT for session management.
-   **Method:** `POST`
-   **Endpoint:** `/users/login`
-   **Authorization:** Not Required

-   **Request Body:**

    ```json
    {
      "email": "john.doe@example.com",
      "password": "yoursecurepassword"
    }
    ```

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "message": "Login successful.",
      "data": {
        "user": {
          "id": "user-id-abc-123",
          "name": "John Doe",
          "email": "john.doe@example.com"
        },
        "token": "your_jwt_token"
      }
    }
    ```

### 3. Get User Details

-   **Description:** Retrieves the details of a specific user by their ID.
-   **Method:** `GET`
-   **Endpoint:** `/users/{userId}`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `userId` (string, required): The unique identifier of the user.

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "data": {
        "user": {
          "id": "user-id-abc-123",
          "name": "John Doe",
          "email": "john.doe@example.com"
        }
      }
    }
    ```

### 4. Update User Information

-   **Description:** Updates a user's profile information.
-   **Method:** `PATCH`
-   **Endpoint:** `/users/{userId}`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `userId` (string, required): The unique identifier of the user.

-   **Request Body:** (Include only the fields that need to be updated)

    ```json
    {
      "name": "Johnathan Doe",
      "profileImage": "https://example.com/new-image.jpg"
    }
    ```

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "message": "User updated successfully.",
      "data": {
        "user": {
          "id": "user-id-abc-123",
          "name": "Johnathan Doe",
          "email": "john.doe@example.com",
          "profileImage": "https://example.com/new-image.jpg"
        }
      }
    }
    ```

### 5. Change User PIN

-   **Description:** Allows a user to change their security PIN.
-   **Method:** `PATCH`
-   **Endpoint:** `/users/{userId}/pin`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `userId` (string, required): The unique identifier of the user.

-   **Request Body:**

    ```json
    {
      "oldPin": "1234",
      "newPin": "5678"
    }
    ```

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "message": "PIN changed successfully."
    }
    ```

---

## Clubs API

This section covers endpoints related to club management.

### 1. Get User's Clubs

-   **Description:** Retrieves all clubs a user is a member of.
-   **Method:** `GET`
-   **Endpoint:** `/clubs`
-   **Authorization:** Required

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "data": {
        "clubs": [
          {
            "id": "club-id-1",
            "name": "Innovators Club",
            "club_number": "12345",
            "district": "41",
            "division": "C",
            "area": "5"
          }
        ]
      }
    }
    ```

### 2. Create a New Club

-   **Description:** Creates a new club and makes the creator a member.
-   **Method:** `POST`
-   **Endpoint:** `/clubs`
-   **Authorization:** Required

-   **Request Body:**

    ```json
    {
      "name": "Pioneers Club",
      "club_number": "54321",
      "district": "42",
      "division": "D",
      "area": "6",
      "chartered_date": "2023-01-15"
    }
    ```

-   **Success Response (`201 Created`):**

    ```json
    {
      "status": "success",
      "message": "Club created successfully.",
      "data": {
        "club": {
          "id": "club-id-2",
          "name": "Pioneers Club",
          "club_number": "54321",
          "created_by": "user-id-abc-123"
        }
      }
    }
    ```

### 3. Join a Club

-   **Description:** Allows a user to join an existing club using the club number.
-   **Method:** `POST`
-   **Endpoint:** `/clubs/join`
-   **Authorization:** Required

-   **Request Body:**

    ```json
    {
      "club_number": "12345"
    }
    ```

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "message": "Successfully joined club."
    }
    ```

---

## Meetings API

This section covers endpoints for managing meetings within a club.

### 1. Get Club Meetings

-   **Description:** Retrieves all meetings for a specific club.
-   **Method:** `GET`
-   **Endpoint:** `/clubs/{clubId}/meetings`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `clubId` (string, required): The ID of the club.

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "data": {
        "meetings": [
          {
            "id": "meeting-id-1",
            "meeting_number": 1,
            "theme": "First Impressions",
            "meeting_date": "2023-10-26",
            "start_time": "18:00",
            "status": "draft",
            "tmod": { "name": "Jane Doe" }
          }
        ]
      }
    }
    ```

### 2. Create a New Meeting

-   **Description:** Creates a new meeting for a club.
-   **Method:** `POST`
-   **Endpoint:** `/clubs/{clubId}/meetings`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `clubId` (string, required): The ID of the club.

-   **Request Body:**

    ```json
    {
      "meeting_number": 2,
      "theme": "Overcoming Challenges",
      "meeting_date": "2023-11-02",
      "start_time": "18:00",
      "tmod_id": "user-id-xyz-789",
      "agenda_items": [
        { "role": "Opening", "allocated_time": 5 },
        { "role": "Speech 1", "allocated_time": 7 }
      ]
    }
    ```

-   **Success Response (`201 Created`):**

    ```json
    {
      "status": "success",
      "message": "Meeting created successfully.",
      "data": {
        "meeting": {
          "id": "meeting-id-2"
        }
      }
    }
    ```

### 3. Get Meeting Details

-   **Description:** Retrieves the full details of a specific meeting, including agenda items.
-   **Method:** `GET`
-   **Endpoint:** `/meetings/{meetingId}`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `meetingId` (string, required): The ID of the meeting.

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "data": {
        "meeting": {
          "id": "meeting-id-1",
          "meeting_number": 1,
          "theme": "First Impressions",
          "meeting_date": "2023-10-26",
          "start_time": "18:00",
          "status": "draft",
          "tmod": { "id": "user-id-1", "name": "Jane Doe" },
          "agenda_items": [
            {
              "id": "agenda-item-1",
              "sequence": 1,
              "role": "Opening",
              "allocated_time": 5,
              "assigned_member": { "id": "user-id-2", "name": "John Smith" }
            }
          ]
        }
      }
    }
    ```

### 4. Update Agenda Items

-   **Description:** Updates one or more agenda items for a meeting.
-   **Method:** `PATCH`
-   **Endpoint:** `/meetings/{meetingId}/agenda`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `meetingId` (string, required): The ID of the meeting.

-   **Request Body:**

    ```json
    {
      "updates": [
        {
          "id": "agenda-item-1",
          "role": "Grand Opening",
          "allocated_time": 6,
          "assigned_to": "user-id-3"
        }
      ]
    }
    ```

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "message": "Agenda updated successfully."
    }
    ```

---

## Club Members API

### 1. Get Club Members

-   **Description:** Retrieves all members of a specific club.
-   **Method:** `GET`
-   **Endpoint:** `/clubs/{clubId}/members`
-   **Authorization:** Required

-   **URL Parameters:**
    -   `clubId` (string, required): The ID of the club.

-   **Success Response (`200 OK`):**

    ```json
    {
      "status": "success",
      "data": {
        "members": [
          { "id": "user-id-1", "name": "Jane Doe" },
          { "id": "user-id-2", "name": "John Smith" }
        ]
      }
    }
    ```

## API Client Example

Here is an example of an API client to interact with the User API.

```typescript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Registers a new user.
 * @param {string} name - The user's name.
 * @param {string} email - The user's email address.
 * @param {string} password - The user's password.
 * @returns {Promise<object>} The response data from the API.
 */
export const registerUser = async (name, email, password) => {
  const response = await api.post('/users', { name, email, password });
  return response.data;
};

/**
 * Logs in a user.
 * @param {string} email - The user's email address.
 * @param {string} password - The user's password.
 * @returns {Promise<object>} The response data from the API.
 */
export const loginUser = async (email, password) => {
  const response = await api.post('/users/login', { email, password });
  if (response.data.data.token) {
    localStorage.setItem('token', response.data.data.token);
  }
  return response.data;
};

/**
 * Retrieves a user's information.
 * @param {string} userId - The ID of the user to retrieve.
 * @returns {Promise<object>} The response data from the API.
 */
export const getUser = async (userId) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

/**
 * Updates a user's information.
 * @param {string} userId - The ID of the user to update.
 * @param {object} updates - An object containing the user fields to update.
 * @returns {Promise<object>} The response data from the API.
 */
export const updateUser = async (userId, updates) => {
  const response = await api.patch(`/users/${userId}`, updates);
  return response.data;
};

/**
 * Changes a user's PIN.
 * @param {string} userId - The ID of the user.
 * @param {string} oldPin - The user's current PIN.
 * @param {string} newPin - The user's new PIN.
 * @returns {Promise<object>} The response data from the API.
 */
export const changePin = async (userId, oldPin, newPin) => {
  const response = await api.patch(`/users/${userId}/pin`, { oldPin, newPin });
  return response.data;
};

// --- Clubs ---
export const getClubs = async () => {
  const response = await api.get('/clubs');
  return response.data;
};

export const createClub = async (clubData) => {
  const response = await api.post('/clubs', clubData);
  return response.data;
};

export const joinClub = async (club_number) => {
  const response = await api.post('/clubs/join', { club_number });
  return response.data;
};

// --- Meetings ---
export const getMeetings = async (clubId) => {
  const response = await api.get(`/clubs/${clubId}/meetings`);
  return response.data;
};

export const createMeeting = async (clubId, meetingData) => {
  const response = await api.post(`/clubs/${clubId}/meetings`, meetingData);
  return response.data;
};

export const getMeetingDetails = async (meetingId) => {
  const response = await api.get(`/meetings/${meetingId}`);
  return response.data;
};

export const updateAgenda = async (meetingId, updates) => {
  const response = await api.patch(`/meetings/${meetingId}/agenda`, { updates });
  return response.data;
};

// --- Club Members ---
export const getClubMembers = async (clubId) => {
  const response = await api.get(`/clubs/${clubId}/members`);
  return response.data;
};
```