# InkSpace Application Architecture

## Overview

InkSpace follows a modular client-server architecture
with separate frontend and backend directories.

## Architecture Layers

### Presentation Layer

HTML, CSS and JavaScript provide the user interface.

### API Service Layer

The frontend api.js file centralizes HTTP requests
and API response handling.

### Routing Layer

Express routes define application endpoints and
forward requests to controller functions.

### Controller Layer

Controllers implement input validation, account
registration, credential verification and blog operations.

### Data Layer

Temporary in-memory storage manages users and blogs.

MongoDB will replace this storage in Module 03.

## Request Flow

```text
User Interface
      |
      v
Frontend API Service
      |
      v
Express Server
      |
      v
API Routes
      |
      v
Controllers
      |
      v
Data Storage
```

## Security

- Password hashing using bcryptjs
- Server-side input validation
- Restricted development CORS configuration
- Environment variables
- Centralized error handling
- Password exclusion from API responses

## Upcoming Improvements

- Persistent MongoDB storage
- Database models
- Complete CRUD operations
- JWT authentication
- Protected API routes
- Resource ownership verification
- Production deployment

## Development Limitation

Temporary frontend identity is not secure authentication.
Private resources are not securely protected yet.

The application must remain local until proper
authorization has been implemented.