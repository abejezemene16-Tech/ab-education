

# AB Education — Interactive Full-Stack E-Learning Platform

**AB Education** is a full-stack interactive programming and technology education platform inspired by the usability of tutorial platforms like W3Schools, built with an original modern UI/UX, role-based dashboards, a live browser code sandbox, automated exercise evaluation, timed assessments, **Cloudinary cloud storage for direct media & document uploads**, and QR-verified printable graduation certificates.

---

## Table of Contents

1. [Project Vision & Overview](#project-vision--overview)
2. [Live Deployment Links](#live-deployment-links)
3. [Key Features](#key-features)
4. [Course Catalog (9 Full Courses)](#course-catalog-9-full-courses)
5. [Technology Stack](#technology-stack)
6. [Project Folder Structure](#project-folder-structure)
7. [Database Architecture (18 Normalized Tables)](#database-architecture-18-normalized-tables)
8. [REST API Endpoints Overview](#rest-api-endpoints-overview)
9. [Local Development Setup](#local-development-setup)
10. [Security & Engineering Highlights](#security--engineering-highlights)
11. [Author & License](#author--license)

---

## Project Vision & Overview

AB Education goes beyond static tutorials by providing a complete hands-on coding environment directly in the browser. Learners can enroll in structured courses, study deep lesson notes, write and execute HTML/CSS/JavaScript code inside a sandboxed preview, complete auto-graded coding exercises, pass timed quizzes and mastery exams, track their progress in real time, and generate scannable QR-verified graduation diplomas.

The platform supports **three role-based portals**:
- **Student:** Course discovery, enrollment, interactive lessons, live code editor, exercise submissions, timed exams, direct profile photo uploads, progress tracking, and downloadable QR-verified certificates.
- **Instructor:** Course creation & publishing, direct Cloudinary uploads for course banners and lesson PDFs/slides/docs, modular curriculum builder, lesson starter code, automated coding exercise builder, and quiz/question bank management.
- **Administrator:** Platform-wide analytics, user & role administration (activate/suspend/delete), course moderation, category management, issued certificate registry, and content moderation queue.

---

## Live Deployment Links

> *Update these placeholders once deployed using `DEPLOYMENT.md`.*

| Service | Platform | URL |
| :--- | :--- | :--- |
| **Frontend Web App** | Vercel | `https://your-ab-education.vercel.app` |
| **Backend REST API** | Render / Railway | `https://your-ab-education-api.onrender.com/api` |
| **Media & File Storage** | Cloudinary | Cloud CDN (`res.cloudinary.com`) |
| **GitHub Repository** | GitHub | `https://github.com/abejezemene16-Tech/ab-education` |

---

## Key Features

### 1. Authentication, Authorization & Profile Management
- Secure registration and login for **Students**, **Instructors**, and **Administrators**.
- Passwords hashed with **bcrypt** and stateless authentication powered by **JWT** (attached automatically via Axios interceptors).
- Strict **Role-Based Access Control (RBAC)** protecting both Express API routes (`verifyToken`, `checkRole`) and React routes (`ProtectedRoute`).
- User profile editor with direct **Cloudinary profile photo upload**, bio editing, and password management.

### 2. Interactive Learning Environment & Live Code Sandbox
- Course detail views with full syllabus breakdown, objectives, difficulty badges, duration, and enrollment status.
- Lesson viewer with sidebar navigation across modules and lessons, Previous/Next navigation, downloadable cloud-hosted study materials (PDF/Slides/Docs), and completion tracking.
- **Live HTML / CSS / JavaScript Code Editor** with starter code templates, Reset button, Run Code button, live console output, and a **sandboxed `<iframe>`** preview so untrusted code never executes on the server.

### 3. Automated Coding Exercises
- Practical coding challenges linked to courses and lessons (`html`, `css`, `javascript`, or `combined`).
- Client-side & recorded **auto-grading engine** (`exerciseEvaluator.js`) checking HTML tags, text, attributes, CSS properties, JS patterns, and console output with instant pass/fail feedback.
- Full submission history persisted in MySQL (`exercise_submissions`).

### 4. Quiz & Examination System
- Supports **Multiple Choice (MCQ)**, **True/False**, and **Short Answer** questions.
- Automatic grading, score percentage calculation, configurable passing thresholds, optional countdown timers, and complete attempt review history (`quiz_attempts`, `quiz_answers`).
- Dedicated Instructor Question Manager for building and editing exams.

### 5. Progress Tracking & QR-Verified Graduation Certificates
- Real-time calculation of completed lessons, course completion percentages, passed exercises, and passed quizzes.
- Printable **A4 Landscape Graduation Diploma** featuring ornamental branding, unique certificate verification code, completion date, and a scannable **QR code**.
- Public certificate verification page (`/verify` and `/verify/:code`) allowing employers and institutions to validate credentials instantly.

### 6. Cloud Storage & Direct File Uploads (Cloudinary)
- Full **Cloudinary + Multer (`memoryStorage`)** integration streaming files directly to the cloud with zero local server disk storage (production-safe for ephemeral cloud hosts like Render).
- **Profile Avatars (`/api/upload/avatar`):** Authenticated users can upload profile photos directly from desktop or mobile with automatic face-focused cropping (`400×400`) and optimization.
- **Course Banners (`/api/upload/thumbnail`):** Instructors and admins can upload 16:9 course thumbnails directly inside both the **Create Course Modal** and **Course Settings** with instant live preview.
- **Lesson Study Materials (`/api/upload/material`):** Instructors can upload **PDF, PPT/PPTX, DOC/DOCX, TXT, or Images** (up to 10MB) directly to Cloudinary and attach them to lessons alongside manual URL support.
- Reusable `FileUploadButton.jsx` component with loading states, error handling, and automatic field population.

### 7. Modern Brand UI/UX & Dark Mode
- Built with the signature **AB Education** color identity (**Royal Blue `#2563EB`**, **Indigo `#4F46E5`**, **Cyan `#06B6D4`**, and **Gold `#F59E0B`**).
- Full **Light Mode & Dark Mode** support, responsive layouts across desktop/tablet/mobile, and smooth interactive floating hover animations across course catalogs and dashboards.

---

## Course Catalog (9 Full Courses)

All 9 courses are published and include custom 16:9 banners (`client/public/courses/`), structured modules, **Deep Dive Mastery Study Notes**, hands-on exercises, and **Comprehensive Mastery Exams (45+ Mastery Questions)**:

| # | Course Title | Category | Level | Banner Asset |
| :---: | :--- | :--- | :--- | :--- |
| 1 | HTML5 & CSS3 Web Design | Web Development | Beginner | `/courses/html-css.jpg` |
| 2 | JavaScript Programming | JavaScript | Beginner | `/courses/javascript.jpg` |
| 3 | React.js Mastery | Frontend Frameworks | Intermediate | `/courses/react.jpg` |
| 4 | Python Programming | Python | Beginner | `/courses/python.jpg` |
| 5 | Mobile App Development | Mobile Development | Intermediate | `/courses/mobile-dev.jpg` |
| 6 | AI & Machine Learning | AI & Machine Learning | Intermediate | `/courses/ai-ml.jpg` |
| 7 | Git and GitHub Mastery | Git & GitHub | Beginner | `/courses/git-github.jpg` |
| 8 | Database Design & MySQL | Database & SQL | Intermediate | `/courses/database.jpg` |
| 9 | Node.js and Backend Development | Node.js & Backend | Intermediate | `/courses/nodejs-backend.jpg` |

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React |
| **Code Sandbox** | Browser HTML/CSS/JS Editor + Sandboxed `<iframe>` Live Preview & Auto-Evaluator |
| **Backend** | Node.js, Express.js (Layered MVC REST API) |
| **Database** | MySQL (Relational Schema with Foreign Keys, Indexes & JSON Columns) via `mysql2` |
| **Cloud Storage & Uploads** | Cloudinary (`cloudinary` v2 SDK), `multer` (`memoryStorage`), MIME & File-Size Validation |
| **Security** | `bcrypt` Password Hashing, JWT Authentication, RBAC Middleware, `helmet`, `express-rate-limit`, Parameterized SQL |
| **Certificates** | Printable A4 Landscape Diploma Styling (`@media print`) + QR Verification Route |
| **Tooling & QA** | ESLint (React 19 strict rules — 0 errors), Vite Production Build, Git & GitHub |

---

## Project Folder Structure

```text
ab-education/
├── README.md
├── DEPLOYMENT.md
├── client/                                 # React 19 + Vite + Tailwind CSS v4
│   ├── public/
│   │   ├── courses/                        # 9 custom 16:9 course thumbnail banners
│   │   ├── hero-banner.jpg                 # Animated homepage hero banner
│   │   └── logo.png                        # Brand logo asset
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js                    # Axios instance + JWT & FormData interceptor
│   │   ├── components/                     # BrandLogo, Navbar, Footer, CodeEditor, FileUploadButton, ProtectedRoute
│   │   ├── context/
│   │   │   └── AuthContext.jsx             # Auth & user role state provider
│   │   ├── pages/
│   │   │   ├── dashboards/
│   │   │   │   ├── AdminDashboard.jsx      # Analytics, users, courses, categories, certs, moderation
│   │   │   │   ├── InstructorDashboard.jsx # Course creation (with banner upload), status toggle & KPIs
│   │   │   │   └── StudentDashboard.jsx    # Enrolled courses, progress, certs & recent activity
│   │   │   ├── Home.jsx                    # Hero discovery, topic search & 9-course showcase
│   │   │   ├── Courses.jsx                 # Searchable & filterable 9-course catalog
│   │   │   ├── CourseDetail.jsx            # Course overview, enrollment, modules & quizzes
│   │   │   ├── LessonViewer.jsx            # Interactive lesson notes, sandbox & cloud materials
│   │   │   ├── Exercise.jsx                # Hands-on coding challenge & auto-checker UI
│   │   │   ├── Quiz.jsx                    # Timed exam runner & instant score summary
│   │   │   ├── Verify.jsx                  # Public QR certificate viewer & print-to-PDF diploma
│   │   │   ├── InstructorCourseManage.jsx  # Curriculum, PDF/banner uploads, exercises, quizzes & settings
│   │   │   ├── Login.jsx / Register.jsx / Profile.jsx
│   │   ├── utils/
│   │   │   └── exerciseEvaluator.js        # Automated HTML/CSS/JS rule evaluator
│   │   ├── App.jsx
│   │   ├── index.css                       # Brand gradients, dark mode, animations & print CSS
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json                         # SPA rewrite rules for Vercel deployment
│   ├── vite.config.js
│   └── package.json
└── server/                                 # Node.js + Express + MySQL2 REST API
    ├── config/
    │   ├── db.js                           # MySQL connection pool
    │   └── cloudinary.js                   # Cloudinary v2 configuration & readiness check
    ├── controllers/
    │   ├── adminController.js
    │   ├── authController.js
    │   ├── categoryController.js
    │   ├── certController.js
    │   ├── courseController.js
    │   ├── exerciseController.js
    │   ├── lessonController.js
    │   ├── progressController.js
    │   ├── quizController.js
    │   └── uploadController.js             # Cloudinary stream upload handlers (avatar, banner, material)
    ├── database/
    │   ├── schema.sql                      # 18-table relational database schema
    │   └── ab_education_export.sql         # Full database export (schema + 9 published courses + exams)
    ├── middleware/
    │   ├── authMiddleware.js               # JWT verifyToken & RBAC checkRole
    │   └── upload.js                       # Multer memoryStorage, MIME allowlist & size limit checks
    ├── routes/                             # Express routers including uploadRoutes.js
    ├── .env.example
    ├── server.js                           # Express app entry point
    └── package.json
```

---

## Database Architecture (18 Normalized Tables)

The MySQL database (`ab_education`, `utf8mb4_unicode_ci`) is normalized with primary keys, foreign-key constraints (`ON DELETE CASCADE` / `RESTRICT` / `SET NULL`), unique composite keys, and performance indexes:

| Domain | Tables |
| :--- | :--- |
| **Users & Access** | `roles`, `users` |
| **Course Structure** | `categories`, `courses`, `course_modules`, `lessons`, `lesson_materials` |
| **Learning Progress** | `enrollments`, `lesson_progress` |
| **Interactive Practice** | `exercises`, `exercise_submissions` |
| **Assessments** | `quizzes`, `questions`, `quiz_attempts`, `quiz_answers` |
| **Credentials & Moderation** | `certificates`, `course_reviews`, `content_reports` |

---

## REST API Endpoints Overview

Base URL (local): `http://localhost:5000/api`

| Module | Base Path | Key Capabilities |
| :--- | :--- | :--- |
| **Authentication** | `/api/auth` | Register, login, profile read/update, password management |
| **Categories** | `/api/categories` | List platform course categories |
| **Courses** | `/api/courses` | List/search/filter courses, course details, instructor CRUD |
| **Lessons & Modules** | `/api/lessons` | Module CRUD, lesson CRUD, starter code, attached materials |
| **Progress** | `/api/progress` | Enroll in course, mark lesson complete, fetch enrollment progress |
| **Exercises** | `/api/exercises` | Course exercises, submit evaluated code, submission history |
| **Quizzes** | `/api/quizzes` | Quiz & question CRUD, submit timed exam, attempt history |
| **Certificates** | `/api/certificates` | Issue eligible certificate, list student certificates, public QR verify |
| **Cloud Uploads** | `/api/upload` | Direct Cloudinary upload for avatars (`/avatar`), course banners (`/thumbnail`), and PDF/Slides materials (`/material`) |
| **Administration** | `/api/admin` | Platform KPIs, user roles/status, course moderation, categories, reports |

---

## Local Development Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- **MySQL 8+ / MariaDB** (e.g. XAMPP + phpMyAdmin)
- **Cloudinary Account** (Free Tier) — enable **Settings → Security → Allow delivery of PDF and ZIP files** so uploaded PDFs open cleanly in the browser
- **Git**

### 1. Clone the Repository
```bash
git clone [https://github.com/abejezemene16-Tech/ab-education.git](https://github.com/abejezemene16-Tech/ab-education.git)
cd ab-education
```

### 2. Import the MySQL Database
1. Start **Apache** and **MySQL** in XAMPP and open **phpMyAdmin** (`http://localhost/phpmyadmin`).
2. Create a database named **`ab_education`** (`utf8mb4_unicode_ci`).
3. Select **`ab_education`** → click **Import** → choose **`server/database/ab_education_export.sql`** (contains both the 18-table schema and all 9 published courses, study notes, exercises, and mastery exams) → click **Import**.
   *(Alternatively, run `server/database/schema.sql` for a clean empty schema.)*

### 3. Configure & Run the Backend Server
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` to match your local MySQL and Cloudinary credentials:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=ab_education
JWT_SECRET=your_local_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```
Start the backend server:
```bash
npm run dev
# Server runs at http://localhost:5000
```

### 4. Configure & Run the Frontend Client
Open a second terminal from the project root:
```bash
cd client
npm install
cp .env.example .env
```
Confirm `client/.env` points to your backend:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the Vite development server:
```bash
npm run dev
# Client runs at http://localhost:5173
```

### 5. Verify Code Quality & Production Build
```bash
cd client
npm run lint
npm run build
```

---

## Security & Engineering Highlights

- **Password Security:** Passwords are salted and hashed with `bcrypt`; password hashes are excluded from API responses.
- **SQL Injection Prevention:** All database queries use parameterized placeholders (`?`) via `mysql2`.
- **Sandboxed Code Execution:** Learner HTML/CSS/JavaScript executes exclusively inside a browser-sandboxed `<iframe>`, preventing server-side arbitrary code execution.
- **Safe Cloud File Uploads:** Upload endpoints enforce JWT authentication, RBAC role restrictions, strict MIME-type allowlists, and file-size caps (5MB for images, 10MB for lesson materials), streaming directly from memory to Cloudinary without writing untrusted files to disk.
- **API Hardening:** Protected with `helmet` HTTP security headers, strict CORS origin allowlisting, JSON body size limits, and `express-rate-limit` brute-force protection.
- **Secret Hygiene:** Live `.env` files (including database credentials, JWT secrets, and Cloudinary API keys) are excluded via `.gitignore`; only sanitized `.env.example` templates are committed.

![AB Education ER Diagram](./er-diagram.png)

---

## Author & License

Developed by **Abeje Zemene** as a Full-Stack Interactive E-Learning Platform Capstone Project (**AB Education**).

This project is released for educational and portfolio demonstration purposes.










































<!-- Other README File look at below -->



<!-- # AB Education — Interactive Full-Stack E-Learning Platform

**Learn to Code by Building.**  
AB Education is a full-stack interactive programming education platform inspired by the usability of tutorial sites like W3Schools, featuring structured courses, a live Monaco HTML/CSS/JS code sandbox, automated exercise grading, timed quizzes, role-based dashboards, Light/Dark mode, and QR-verified printable certificates.

---

## Key Features

### Student Experience
- **Course Discovery:** Search and filter published courses by topic and difficulty.
- **Interactive Lesson Viewer:** Module sidebar, Markdown/text explanations, downloadable MDN resources, lesson completion tracking, and an embedded **Try-it-Yourself Monaco Sandbox**.
- **Sandboxed Code Editor & Auto-Graded Exercises:** Write HTML, CSS, and JavaScript with instant sandboxed `iframe` preview (`sandbox="allow-scripts"`), live console capture, JS syntax/runtime error detection, guided hints/answers, and saved submission history.
- **Timed Quizzes & Auto-Grading:** Multiple-choice, true/false, and short-answer assessments with countdown timers, auto-submit on timeout, detailed answer reviews, and attempt history.
- **QR-Verified Certificates:** Unlock downloadable/printable PDF certificates with unique verification codes (`AB-YYYY-XXXXXXXX`) and scannable QR codes.
- **Global Light / Dark Mode:** Persistent theme switching across the entire application.

### Instructor Studio
- Create, edit, publish/unpublish courses.
- Build structured curricula (modules, lessons, starter code, and external materials).
- Create interactive coding exercises with rule-based auto-checking (no raw JSON required).
- Create timed quizzes and manage MCQ, True/False, and Short Answer questions.

### Admin Control Center
- Real-time platform analytics (students, instructors, courses, lessons, enrollments, certificates, and category breakdowns).
- User & Role management (promote roles, activate/suspend accounts, remove users).
- Course moderation (publish/unpublish/delete) and category management.
- Issued certificate registry and content report moderation queue.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router, Tailwind CSS v4, Lucide Icons, Axios |
| **Code Sandbox** | `@monaco-editor/react`, Sandboxed HTML5 `iframe` + `postMessage` Console |
| **Certificates** | `qrcode.react` (SVG QR Codes) + Print-ready CSS PDF Export |
| **Backend** | Node.js, Express.js, REST API, JWT, bcryptjs, Helmet, Express Rate Limit |
| **Database** | MySQL / MariaDB (`mysql2/promise`) — 18 normalized relational tables |

---

## Project Structure

```text
ab-education/
├── client/                  # React 19 + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── api/             # Axios instance with JWT interceptor
│   │   ├── components/      # Navbar, Footer, ProtectedRoute, CodeEditor
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── pages/           # Home, Courses, CourseDetail, LessonViewer, Exercise, Quiz, Verify, Login, Register, Profile
│   │   │   └── dashboards/  # StudentDashboard, InstructorDashboard, AdminDashboard
│   │   └── utils/           # exerciseEvaluator.js (HTML/CSS/JS auto-checker)
│   └── vercel.json          # SPA rewrite rules for deployment
└── server/                  # Node.js + Express + MySQL2
    ├── config/              # db.js (MySQL connection pool)
    ├── controllers/         # auth, course, lesson, progress, exercise, quiz, cert, admin
    ├── database/            # schema.sql, ab_education_export.sql
    ├── middleware/          # authMiddleware.js (verifyToken, checkRole)
    ├── routes/              # Express routers for each resource
    ├── .env.example         # Environment variable template
    └── server.js            # Express entry point with Helmet & Rate Limiting
    
    
    
    
    Local Setup Instructions
Prerequisites
Node.js (v18+)

MySQL / MariaDB (e.g., XAMPP with phpMyAdmin)

1. Database Setup
Start Apache & MySQL in XAMPP and open http://localhost/phpmyadmin.

Create a database named ab_education.

Import server/database/ab_education_export.sql (includes full schema + sample courses/quizzes) or server/database/schema.sql.

2. Backend Setup


bash:-

cd server
npm install
cp .env.example .env
# Edit .env with your MySQL credentials and a strong JWT_SECRET
npm run dev






The API server runs at http://localhost:5000.


3. Frontend Setup:-


Bash:-

cd client
npm install
cp .env.example .env
npm run dev







The React app runs at http://localhost:5173.




Public Certificate Verification
Anyone can verify a certificate without logging in by visiting /verify or scanning the certificate's QR code (/verify/AB-YYYY-XXXXXXXX).





























 -->














