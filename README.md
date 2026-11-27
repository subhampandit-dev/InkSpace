# InkSpace — A Space for Stories

A modern, responsive full-stack blogging platform designed for curious
minds, creative writers, and meaningful storytelling.

> Read deeply. Think freely. Write boldly.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

## Overview

InkSpace is a blogging application being developed as a progressive
full-stack web development project under the CODOMAX Full Stack
Development Internship.

The project combines a responsive and accessible frontend with a
modular Node.js and Express.js backend.

The application features an original editorial design system with
forest-green accents, ivory backgrounds, elegant typography, and
a distraction-free writing experience.

Module 01 focused on frontend development, while Module 02 introduces
REST APIs, server-side validation, password hashing, blog management,
and frontend-backend integration.

## Features

### Homepage

- Responsive navigation
- Featured article section
- Dynamic blog cards
- Backend-powered article retrieval
- Real-time article search
- Category-based filtering
- Individual article retrieval through REST APIs
- Article preview dialogs
- Markdown content rendering
- Dynamic category filters
- Editorial sample stories when the backend is unavailable

### Authentication Interface

- Login and registration pages
- Backend-powered user registration
- Server-side credential verification
- Password hashing using bcryptjs
- Duplicate email validation
- Client-side and server-side form validation
- Password visibility controls
- Password strength indicator
- Password confirmation validation
- API error handling
- Temporary session-based user identity

### Writer Dashboard

- Responsive sidebar navigation
- Personalized writer profile
- Backend-powered story retrieval
- Dynamically calculated writing statistics
- Published and draft story filters
- Story search
- Article details preview
- Cover image thumbnails
- Saved draft editing
- Logout functionality

### Writing Studio

- Markdown formatting toolbar
- Blog title and category selection
- Cover image upload and preview
- Image type and size validation
- Live word and character count
- Estimated reading time
- Article preview
- Server-side draft saving
- Draft restoration
- Backend-powered publishing
- Duplicate draft prevention during normal saves
- Loading states and error notifications

### Backend

- Node.js and Express.js server
- Modular REST API architecture
- User registration and login endpoints
- Blog creation and retrieval endpoints
- Author-specific story retrieval
- Draft creation and updating
- Server-side request validation
- Password hashing
- Environment variable configuration
- Restricted development CORS configuration
- Centralized error handling
- Server health-check endpoint
- Temporary in-memory data storage

## Technology Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| HTML5 | Semantic page structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | DOM manipulation and application logic |
| Fetch API | Frontend-backend communication |
| Session Storage | Temporary user identity |

### Backend

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime environment |
| Express.js | REST API and server development |
| bcryptjs | Password hashing |
| dotenv | Environment variable management |
| CORS | Cross-origin request configuration |
| Nodemon | Automatic development server restarts |
| In-memory Storage | Temporary user and blog storage |

### Development Tools

| Technology | Purpose |
|------------|---------|
| Git | Version control |
| GitHub | Source code hosting |
| Visual Studio Code | Code development |
| Live Server | Local frontend development |
| npm | Dependency management |

## Project Structure

```text
InkSpace/
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── blogController.js
│   ├── data/
│   │   └── store.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── blogRoutes.js
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   ├── css/
│   │   ├── style.css
│   │   ├── auth.css
│   │   ├── dashboard.css
│   │   ├── editor.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── api.js
│   │   ├── main.js
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   └── editor.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   └── create-blog.html
│
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   └── MODULES.md
├── screenshots/
├── .gitignore
└── README.md
```

## Application Architecture

```text
Frontend Interface
        |
        v
Central API Service (api.js)
        |
        v
HTTP Requests / JSON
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
Temporary Data Storage
```

The frontend and backend are organized independently to improve
maintainability, scalability, and separation of concerns.

Persistent database storage will be introduced in Module 03.

## REST API Endpoints

Base URL:

```text
http://127.0.0.1:5000/api
```

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Verify user credentials |
| POST | `/api/blogs` | Create or save a blog |
| GET | `/api/blogs` | Retrieve published blogs |
| GET | `/api/blogs/:id` | Retrieve an individual published blog |
| GET | `/api/blogs/author/:authorId` | Retrieve a writer's stories |

### Supported Query Parameters

| Parameter | Description |
|-----------|-------------|
| category | Filter published articles by category |
| search | Search published articles |

Example:

```text
GET /api/blogs?category=Technology
GET /api/blogs?search=InkSpace
```

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- Visual Studio Code
- Live Server extension

### 1. Clone the repository

```bash
git clone -b module-02-backend https://github.com/subhampandit-dev/InkSpace.git
```

```bash
cd InkSpace
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend directory.

```env
PORT=5000
NODE_ENV=development
```

An `.env.example` file is provided as a reference.

Never commit your actual `.env` file to GitHub.

### 4. Start the backend server

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

Backend URL:

```text
http://127.0.0.1:5000
```

Health-check endpoint:

```text
http://127.0.0.1:5000/api/health
```

### 5. Start the frontend

1. Open the frontend directory in Visual Studio Code.
2. Open `index.html` using Live Server.
3. Ensure Live Server is running on port 5500.
4. Keep the backend server running in a separate terminal.

Frontend URL:

```text
http://127.0.0.1:5500/index.html
```

Serve only the frontend directory using Live Server to avoid
exposing backend configuration files.

### 6. Explore the application

- Register a fictional test account.
- Login using registered credentials.
- Open the Writer Dashboard.
- Create a story in the Writing Studio.
- Save the story as a draft.
- Publish the article.
- View the published article on the homepage.

## Design System

InkSpace follows a minimal editorial design philosophy focused
on readability, simplicity, and meaningful content.

| Color | Hex Code |
|-------|----------|
| Ivory | #FAF8F3 |
| Ink Black | #18221B |
| Forest Green | #31563E |
| Dark Forest | #23412E |
| Sage | #E5E9DF |
| Sand | #D6B98B |

### Typography

- Headings: Georgia Serif
- Body: Segoe UI
- Interface: Clean and accessible typography

### Design Principles

- Responsive layouts
- Visual consistency
- Accessible interactions
- Generous whitespace
- Minimal distractions
- Content-first user experience

## Security Measures

The current implementation includes:

- Password hashing using bcryptjs
- Password exclusion from API responses
- Server-side request validation
- Duplicate email validation
- Restricted development CORS configuration
- Environment variable management
- Centralized error handling
- Safe DOM rendering of user-generated content
- Request body size limits
- Cover image type and size validation

Secure authentication and resource ownership verification
will be introduced in Module 05.

## Development Roadmap

- [x] Module 01: Frontend Development
- [ ] Module 02: Backend Development
- [ ] Module 03: Database Integration
- [ ] Module 04: CRUD Operations
- [ ] Module 05: Authentication and User Dashboard
- [ ] Module 06: Final Testing and Deployment

## Current Limitations

The current version is a local development implementation.

- Users and blogs are stored temporarily in server memory.
- All server data is cleared when the backend restarts.
- Persistent database storage is not yet implemented.
- User identity is temporarily managed through sessionStorage.
- JWT authentication is not yet implemented.
- Author IDs are not securely verified against authenticated sessions.
- Author-specific routes do not yet enforce secure authorization.
- Published article editing and deletion are planned.
- Existing browser-local stories have not been migrated.
- The application is not yet ready for production deployment.

## Future Enhancements

- MongoDB database integration
- Mongoose database models
- Persistent user and blog storage
- Complete CRUD operations
- JWT-based authentication
- Protected API and dashboard routes
- Secure resource ownership verification
- User profile management
- Improved error handling
- Performance optimization
- Production deployment

## Documentation

Additional technical documentation is available in the
`docs` directory.

| Document | Description |
|----------|-------------|
| [API Documentation](docs/API.md) | REST API endpoints and request formats |
| [Architecture](docs/ARCHITECTURE.md) | Application architecture and request flow |
| [Module Roadmap](docs/MODULES.md) | Development progress and upcoming modules |

## Screenshots

Application screenshots are available in the
[screenshots](screenshots/) directory.

## Learning Outcomes

Through the development of InkSpace, this project provides
practical experience in:

- Responsive web development
- UI/UX design principles
- Reusable CSS architecture
- JavaScript DOM manipulation
- Client-side form validation
- Server-side request validation
- REST API development
- Node.js and Express.js
- Password hashing
- Frontend-backend communication
- Asynchronous JavaScript
- Modular application architecture
- Error handling
- Safe rendering of user-generated content
- Environment configuration
- Git and GitHub version control

## Author

Developed by [subhampandit-dev](https://github.com/subhampandit-dev)
as part of the CODOMAX Full Stack Development Internship.

## Acknowledgements

- CODOMAX Full Stack Development Internship
- Open-source web development community
- Node.js and Express.js communities

This project is built for educational purposes, practical learning,
and continuous improvement in modern full-stack web development.

---

InkSpace — Every voice deserves a space.