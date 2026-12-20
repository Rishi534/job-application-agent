# Job Application Agent

A full-stack MERN application that simplifies job searching, provides personalized job recommendations, and helps users manage their job applications through a centralized dashboard.

The application integrates real-world job listings with a rule-based matching algorithm to recommend relevant opportunities based on users' skills, preferred roles, and locations.

 **Live Application:** [Job Application Agent](https://job-application-agent-khaki.vercel.app)

## Features

- **User Authentication:** Registration and login using JWT authentication and bcrypt password hashing.
- **Live Job Search:** Search real-world job opportunities using the JSearch API.
- **Personalized Recommendations:** Calculate job relevance based on user skills and preferences.
- **Application Tracking:** Create, view, update, and delete job applications.
- **Saved Jobs:** Bookmark job opportunities for future reference.
- **Dashboard:** Monitor application statistics, interview counts, saved jobs, and recent applications.
- **Profile Management:** Update skills, preferred job roles, and locations.
- **Duplicate Prevention:** Prevent duplicate saved jobs and applications with matching job URLs.
- **API Caching:** Reduce repeated external API requests using in-memory caching.
- **Protected Routes:** Restrict unauthorized access to user-specific resources.

## Tech Stack

| Layer                | Technologies                 |
| -------------------- | ---------------------------- |
| Frontend             | React.js, Tailwind CSS, Vite |
| Backend              | Node.js, Express.js          |
| Database             | MongoDB Atlas, Mongoose      |
| Programming Language | JavaScript                   |
| Authentication       | JWT, bcrypt                  |
| External API         | JSearch API                  |
| API Testing          | Postman                      |
| Version Control      | Git, GitHub                  |

## System Architecture

```text
React Frontend
      |
      | REST API / JSON
      |
Node.js + Express.js
      |
      +---- JWT Authentication Middleware
      |
      +---- MongoDB Atlas
      |
      +---- In-Memory Job Cache
      |
      +---- JSearch API
```

## Job Matching Algorithm

The application implements a rule-based scoring algorithm to calculate the relevance of job opportunities.

| Matching Criteria  | Maximum Score |
| ------------------ | ------------: |
| Skills Matching    |            70 |
| Preferred Role     |            20 |
| Preferred Location |            10 |
| Total              |           100 |

### Scoring Logic

- Skills Score = (Number of matched skills / Total user skills) × 70
- Role Score = 20 if the preferred role matches the job title.
- Location Score = 10 if the preferred location matches the job location.
- Final Match Score = Skills Score + Role Score + Location Score.

The skills score is rounded to the nearest integer. If no skills are provided, the skills score is zero.

Job recommendations are sorted in descending order of their match scores.

## Application Status Management

Users can track their job applications through the following statuses:

- Applied
- In Progress
- Interview
- Offer
- Rejected

The dashboard displays application statistics based on the user's tracked applications.

## API Caching

The backend uses an in-memory caching mechanism to reduce unnecessary external API requests.

- Cache duration: 6 hours.
- Maximum cache entries: 200.
- Cache keys are generated using the normalized search query and country.
- Repeated searches can retrieve cached job listings.
- Personalized match scores are calculated separately for each user.

## Project Structure

```text
job-application-agent/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Application.js
│   │   └── SavedJob.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── savedJobRoutes.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── JobSearch.jsx
│   │   ├── Applications.jsx
│   │   ├── SavedJobs.jsx
│   │   ├── Settings.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Layout.jsx
│   │   └── config.js
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- JSearch API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Rishi534/job-application-agent.git
cd job-application-agent
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JSEARCH_API_KEY=your_jsearch_api_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm start
```

The backend will be available at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

The frontend is normally available at:

```text
http://localhost:5173
```

### 4. Production Build

From the frontend directory, run:

```bash
npm run build
npm run preview
```

The production preview is normally available at:

```text
http://localhost:4173
```

Ensure the backend server is running and the preview origin is allowed by its CORS configuration.

## REST API Endpoints

### Authentication and User Profile

| Method | Endpoint            | Description             |
| ------ | ------------------- | ----------------------- |
| POST   | /api/users/register | Register a new user     |
| POST   | /api/users/login    | Authenticate a user     |
| GET    | /api/users/profile  | Retrieve user profile   |
| PUT    | /api/users/profile  | Update user preferences |

### Job Search

| Method | Endpoint  | Description                             |
| ------ | --------- | --------------------------------------- |
| GET    | /api/jobs | Search and retrieve job recommendations |

Supported query parameters:

- `search` — Job role or skill.
- `location` — Preferred job location.
- `country` — Two-letter country code, defaulting to `in` when not supplied.

### Applications

| Method | Endpoint               | Description                        |
| ------ | ---------------------- | ---------------------------------- |
| GET    | /api/applications      | Retrieve applications              |
| POST   | /api/applications      | Create an application              |
| PUT    | /api/applications/\:id | Update application status or notes |
| DELETE | /api/applications/\:id | Delete an application              |

### Saved Jobs

| Method | Endpoint             | Description         |
| ------ | -------------------- | ------------------- |
| GET    | /api/saved-jobs      | Retrieve saved jobs |
| POST   | /api/saved-jobs      | Save a job          |
| DELETE | /api/saved-jobs/\:id | Remove a saved job  |

Protected API endpoints require an authentication header:

```text
Authorization: Bearer <JWT_TOKEN>
```

## Security Features

- Password hashing using bcrypt.
- JWT-based authentication with token expiration.
- Authentication middleware for protected API endpoints.
- User-specific database operations.
- Environment variables for sensitive credentials.
- Configurable CORS policy.
- Database-level duplicate prevention for matching non-empty job URLs.
- Backend input validation and error handling.

## Current Limitations

- Live job availability depends on the external JSearch API.
- External API requests are subject to subscription limits.
- In-memory cached data is cleared when the backend restarts.
- Job matching is based on keyword matching and user preferences.
- Job applications are submitted through external job websites. The application provides tracking rather than automatic submission.
- The backend supports country selection, but the current frontend does not provide a dedicated country selector.

## Deployment

| Component   | Platform         |
| ----------- | ---------------- |
| Frontend    | Vercel (planned) |
| Backend     | Render (planned) |
| Database    | MongoDB Atlas    |
| Source Code | GitHub           |

## Acknowledgements

- JSearch by OpenWeb Ninja for external job listing data.
- MongoDB Atlas for cloud database services.
- React.js, Express.js, Node.js, and Tailwind CSS.

## Author

**Rishi Kumar Manjhi**

B.Tech in Computer Science and Engineering

[GitHub Profile](https://github.com/Rishi534)
