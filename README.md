# AB Education — Interactive Full-Stack E-Learning Platform

**AB Education** is a full-stack interactive programming and technology education platform inspired by the usability of tutorial platforms like W3Schools, built with an original modern UI/UX, role-based dashboards, a **role-aware Google Gemini AI Assistant (SSE streaming, multimodal uploads, and bilingual English/Amharic voice support)**, a live browser code sandbox, automated exercise evaluation, timed assessments, **Cloudinary cloud storage for direct media & document uploads**, and QR-verified printable graduation certificates.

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

AB Education goes beyond static tutorials by providing a complete hands-on coding and AI-mentored learning environment directly in the browser. Learners can enroll in structured courses, study deep lesson notes, write and execute HTML/CSS/JavaScript code inside a sandboxed preview, chat with a live MySQL-aware Gemini AI Tutor (via text, voice, screenshots, PDFs, or code files), complete auto-graded coding exercises, pass timed quizzes and mastery exams, track their progress in real time, and generate scannable QR-verified graduation diplomas.

The platform supports **three role-based portals**:
- **Student:** Course discovery, enrollment, interactive lessons, live code editor, exercise submissions, timed exams, **AI Study Guide & AI Coding Tutor**, post-exam AI mistake explainer, direct profile photo uploads, progress tracking, notifications, and downloadable QR-verified certificates.
- **Instructor:** Course creation & publishing, direct Cloudinary uploads for course banners and lesson PDFs/slides/docs, modular curriculum builder, lesson starter code, automated coding exercise builder, quiz/question bank management, **Instructor AI Teaching Assistant**, and **1-click AI Quiz Question Generator**.
- **Administrator:** Platform-wide interactive analytics, user & role administration (create/activate/suspend/delete), course creation & moderation, enrolled students directory, category management, issued certificate registry, content moderation queue, system activity logs, and **Admin AI Platform Analyst**.

---

## Live Deployment Links

> *Update these placeholders once deployed using `DEPLOYMENT.md`.*

| Service | Platform | URL |
| :--- | :--- | :--- |
| **Frontend Web App** | Vercel | `https://your-ab-education.vercel.app` |
| **Backend REST API** | Render / Railway | `https://your-ab-education-api.onrender.com/api` |
| **Media & File Storage** | Cloudinary | Cloud CDN (`res.cloudinary.com`) |
| **AI Intelligence Layer** | Google Gemini API | Dynamic Free-Tier Flash / Pro Models |
| **GitHub Repository** | GitHub | `https://github.com/abejezemene16-Tech/ab-education` |

---

## Key Features

### 1. Authentication, Authorization & Profile Management
- Secure registration and login for **Students**, **Instructors**, and **Administrators** (including **Google OAuth** sign-in via `GoogleAuthButton.jsx` and email verification support via `emailService.js`).
- Passwords hashed with **bcrypt** and stateless authentication powered by **JWT** (attached automatically via Axios interceptors).
- Strict **Role-Based Access Control (RBAC)** protecting both Express API routes (`verifyToken`, `checkRole`) and React routes (`ProtectedRoute`).
- Unified `AccountSettingsPanel.jsx` and user profile editor with direct **Cloudinary profile photo upload**, resilient avatar rendering (`referrerPolicy="no-referrer"` + automatic fallback to clean user initials), bio editing, notification preferences, and password management.

### 2. Interactive Learning Environment & Live Code Sandbox
- Streamlined **Course Detail** page (`CourseDetail.jsx`) with compact above-the-fold hero card, fullscreen banner lightbox preview, enrollment/progress controls, and a clean 1-click tabbed switcher (`Curriculum`, `Exercises`, `Quizzes & Exams`, `About & Objectives`, `Certificate`).
- Sticky **Course Track Quick-Navigation Bar** (`CourseTrackBar.jsx`) with horizontal track pills, scroll arrows, inline search bar, and direct catalog shortcut.
- Lesson viewer with sidebar navigation across modules and lessons, Previous/Next navigation, in-app study material viewer (`MaterialViewer.jsx`) for cloud-hosted PDFs/Slides/Docs, and completion tracking.
- **Live HTML / CSS / JavaScript Code Editor** with starter code templates, Reset button, Run Code button, live console output, and a **sandboxed `<iframe>`** preview so untrusted code never executes on the server.

### 3. Automated Coding Exercises
- Practical coding challenges linked to courses and lessons (`html`, `css`, `javascript`, or `combined`).
- Client-side & recorded **auto-grading engine** (`exerciseEvaluator.js`) checking HTML tags, text, attributes, CSS properties, JS patterns, and console output with instant pass/fail feedback.
- Full submission history persisted in MySQL (`exercise_submissions`).
- Integrated **AI Exercise Coach** that inspects the learner's live code and console errors to give guided hints without leaking verbatim final answers.

### 4. Quiz & Examination System
- Supports **Multiple Choice (MCQ)**, **True/False**, and **Short Answer** questions.
- Automatic grading, score percentage calculation, configurable passing thresholds, optional countdown timers, and complete attempt review history (`quiz_attempts`, `quiz_answers`).
- Post-submission **AI Exam Mistake Explainer** (`POST /api/ai/explain-quiz`) clarifying misconceptions and reinforcing concepts with practical examples.
- Dedicated Instructor Question Manager (`InstructorCourseManage.jsx`) with a built-in **Gemini AI Quiz Generator** (`POST /api/ai/generate-quiz`) for drafting and approving MCQ, True/False, and Short Answer questions in one click.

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

### 7. Modern Calm Brand UI/UX, Workspace Dashboards & Dark Mode
- Refined **AB Education** calm visual identity built around deep navy (`#122652`), balanced royal blue (`#1e40af`), soft muted slate-blue active states (`#e0e9f8`), and warm gold/amber accents (`#FACC15`) designed to reduce glare and eye strain during long coding sessions.
- Unified responsive `DashboardLayout.jsx` across **Student**, **Instructor**, and **Admin** workspaces featuring a sticky dark navigation sidebar, subtle active tab indicators, live data sync controls (`RefreshButton.jsx`), notification center (`NotificationBell.jsx`), custom `CourseBrandIcon.jsx` badges, and sign-out confirmation (`LogoutModal.jsx`).
- **4-Image Animated Homepage Hero Slideshow** (`hero-banner.jpg` through `hero-banner4.jpeg`) with 6-second crossfades on tablet/desktop and clean single-row **Topic & Difficulty Dropdowns** in the Featured Courses showcase.
- Full **Light Mode & Dark Mode** support (`ThemeContext.jsx`), responsive layouts across desktop/tablet/mobile, and smooth interactive hover animations.

### 8. Role-Based Google Gemini AI Assistant Suite
Powered by a dedicated Express AI engine (`server/controllers/aiController.js` & `server/routes/aiRoutes.js`) and a Gemini-style interactive drawer (`client/src/components/AiAssistantDrawer.jsx`):
- **Role-Specific Intelligence Grounded in Live MySQL Data:**
  - **Student AI Study Guide & Coding Tutor:** Reads the live 9-course MySQL catalog and the student's real enrollments, lesson progress, quiz scores, coding labs, and certificates to build personalized study roadmaps and debug live sandbox code.
  - **Instructor AI Teaching Assistant:** Uses real instructor course and enrollment metrics to outline new modules, draft lesson notes, propose coding lab challenges, and suggest completion improvements.
  - **Admin AI Platform Analyst:** Audits live platform KPIs, draft courses pending approval, enrollment completion rates, and open content moderation reports, and drafts platform announcements.
- **Real-Time SSE Streaming & Smart Model Failover:**
  - Streams word-by-word responses via Server-Sent Events (`POST /api/ai/stream`) with **Stop Generating** and **Regenerate** controls.
  - **Dynamic Model Discovery (`GET /api/ai/models`):** Automatically queries active Gemini models for the configured API key, remembers the last fast working model, puts overloaded `503`/`429` models on a 3-minute cooldown, and fails over seamlessly without lag.
  - **Performance Modes:** Composer dropdown supporting `Auto`, `Fast`, `Balanced`, `Deep Analysis` (bounded thinking `thinkingBudget: 2048` + extended timeout to prevent stalls), and direct live free-tier model selection, alongside `Detailed` / `Quick` response depth.
- **Multimodal Vision & File Analysis:**
  - Gemini-style **`+`** composer attachment menu, **`Ctrl + V` screenshot paste**, and **Drag & Drop** for images (in-browser auto-compressed), PDFs, and source code files (`.js`, `.jsx`, `.html`, `.css`, `.py`, `.sql`, `.json`, `.md`, `.txt`) with square preview thumbnails.
- **Bilingual English & Amharic (አማርኛ) Voice & Strict Language Lock:**
  - **Strict Language Matching:** English prompts receive 100% English replies unless Amharic is explicitly requested; Amharic prompts receive natural Amharic replies (keeping code/technical terms in English) unless English is requested.
  - **Voice Input (Speech-to-Text):** Live microphone dictation with an `EN` / `አማ` switcher and live transcript banner.
  - **Voice Playback (Text-to-Speech):** Natural Amharic and English read-aloud (`POST /api/ai/tts`) with automatic browser fallback on every AI reply.
- **Productivity & Workspace Controls:**
  - Persistent per-user chat history (`localStorage`) in a collapsible left sidebar (works in both Drawer and Fullscreen Maximized modes) with **Pin/Unpin**, **Search**, **Delete**, **Clear Unpinned**, and **Export to Markdown (`.md`)**.
  - Inline **Edit & Resend** and **Copy** buttons on user prompts, one-click code block copy, expandable fullscreen prompt composer (`⤢`), minimize-to-floating-bar, maximize fullscreen, and background page scroll lock (`overscroll-contain`).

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
| **AI & Voice Layer** | Google Gemini REST API (`streamGenerateContent` SSE, `generateContent`, `ListModels`), Multimodal Vision/PDF Analysis, Web Speech API (EN/አማ STT), Natural Amharic & English TTS |
| **Code Sandbox** | Browser HTML/CSS/JS Editor + Sandboxed `<iframe>` Live Preview & Auto-Evaluator |
| **Backend** | Node.js, Express.js (Layered MVC REST API) |
| **Database** | MySQL (Relational Schema with Foreign Keys, Indexes & JSON Columns) via `mysql2` |
| **Cloud Storage & Uploads** | Cloudinary (`cloudinary` v2 SDK), `multer` (`memoryStorage`), MIME & File-Size Validation |
| **Security** | `bcrypt` Password Hashing, JWT Authentication, Google OAuth, RBAC Middleware, `helmet`, `express-rate-limit` (Auth + Dedicated AI Limiter), Parameterized SQL |
| **Certificates** | Printable A4 Landscape Diploma Styling (`@media print`) + QR Verification Route |
| **Tooling & QA** | ESLint (React 19 strict rules — 0 errors, 0 warnings), Vite Production Build, Git & GitHub |

---

## Project Folder Structure

```text
ab-education/
├── README.md
├── DEPLOYMENT.md
├── DEFENSE_GUIDE.md                        # Capstone defense presentation & walkthrough guide
├── er-diagram.png                          # Entity-Relationship database diagram
├── client/                                 # React 19 + Vite + Tailwind CSS v4
│   ├── public/
│   │   ├── courses/                        # 9 custom 16:9 course thumbnail banners
│   │   ├── hero-banner.jpg                 # 4-image rotating homepage hero slideshow assets
│   │   ├── hero-banner2.jpeg
│   │   ├── hero-banner3.jpeg
│   │   ├── hero-banner4.jpeg
│   │   └── logo.png                        # Brand logo asset
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js                    # Axios instance + JWT & FormData interceptor
│   │   ├── components/
│   │   │   ├── AccountSettingsPanel.jsx    # Unified profile, security, notifications & sandbox settings
│   │   │   ├── AiAssistantDrawer.jsx       # Pro Gemini-style streaming multimodal & voice AI drawer
│   │   │   ├── BrandLogo.jsx
│   │   │   ├── CodeEditor.jsx              # Live sandboxed HTML/CSS/JS editor + console
│   │   │   ├── CourseBrandIcon.jsx         # Dynamic subject-branded course icons
│   │   │   ├── CourseTrackBar.jsx          # Sticky course quick-navigation & search bar
│   │   │   ├── DashboardLayout.jsx         # Shared sidebar workspace layout (Student/Instructor/Admin)
│   │   │   ├── FileUploadButton.jsx        # Reusable Cloudinary upload button
│   │   │   ├── Footer.jsx
│   │   │   ├── GoogleAuthButton.jsx        # Google OAuth sign-in button
│   │   │   ├── LogoutModal.jsx             # Sign-out confirmation modal
│   │   │   ├── Navbar.jsx
│   │   │   ├── NotificationBell.jsx        # Real-time user notification dropdown
│   │   │   ├── ProtectedRoute.jsx          # Role-based route guard
│   │   │   └── RefreshButton.jsx           # Manual data sync button with feedback state
│   │   ├── context/
│   │   │   ├── AuthContext.jsx             # Auth & user role state provider
│   │   │   └── ThemeContext.jsx            # Persistent Light / Dark mode provider
│   │   ├── pages/
│   │   │   ├── dashboards/
│   │   │   │   ├── AdminDashboard.jsx      # Interactive charts, users, courses, enrollments, moderation & Admin AI Analyst
│   │   │   │   ├── InstructorDashboard.jsx # Course management, analytics, students & Instructor AI Assistant
│   │   │   │   └── StudentDashboard.jsx    # Enrolled courses, progress, certs & Student AI Study Guide
│   │   │   ├── About.jsx                   # Platform overview & mission page
│   │   │   ├── Home.jsx                    # 4-banner hero slideshow & dropdown-filtered 9-course showcase
│   │   │   ├── Courses.jsx                 # Searchable & filterable 9-course catalog
│   │   │   ├── CourseDetail.jsx            # Compact hero, banner lightbox & 1-click tabbed syllabus
│   │   │   ├── LessonViewer.jsx            # Interactive lesson notes, sandbox, cloud materials & AI Tutor
│   │   │   ├── MaterialViewer.jsx          # Clean viewer for attached PDFs, slides & study documents
│   │   │   ├── Exercise.jsx                # Hands-on coding challenge, auto-checker & AI Coach
│   │   │   ├── Quiz.jsx                    # Timed exam runner, score summary & AI Mistake Explainer
│   │   │   ├── Verify.jsx                  # Public QR certificate viewer & print-to-PDF diploma
│   │   │   ├── InstructorCourseManage.jsx  # Curriculum, PDF/banner uploads, labs, quizzes & AI Quiz Generator
│   │   │   └── Login.jsx / Register.jsx / Profile.jsx
│   │   ├── utils/
│   │   │   └── exerciseEvaluator.js        # Automated HTML/CSS/JS rule evaluator
│   │   ├── App.jsx
│   │   ├── index.css                       # Calm brand tokens, dark mode, animations & print CSS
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
    │   ├── aiController.js                 # Gemini SSE streaming, model failover, multimodal, TTS & quiz generator
    │   ├── authController.js
    │   ├── categoryController.js
    │   ├── certController.js
    │   ├── courseController.js
    │   ├── exerciseController.js
    │   ├── lessonController.js
    │   ├── notificationController.js       # In-app notification read/mark-read handlers
    │   ├── progressController.js
    │   ├── quizController.js
    │   └── uploadController.js             # Cloudinary stream upload handlers (avatar, banner, material)
    ├── database/
    │   ├── schema.sql                      # 18-table relational database schema
    │   └── ab_education_export.sql         # Full database export (schema + 9 published courses + exams)
    ├── middleware/
    │   ├── authMiddleware.js               # JWT verifyToken & RBAC checkRole
    │   └── upload.js                       # Multer memoryStorage, MIME allowlist & size limit checks
    ├── routes/                             # Express routers including aiRoutes.js, uploadRoutes.js & notificationRoutes.js
    ├── utils/
    │   └── emailService.js                 # Transactional email helper
    ├── .env.example
    ├── server.js                           # Express app entry point (12mb JSON limit for multimodal AI)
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
| **Authentication** | `/api/auth` | Register, login, Google OAuth, profile read/update, password management |
| **Gemini AI Assistant** | `/api/ai` | List live models (`/models`), SSE multimodal streaming (`/stream`), Amharic/English voice TTS (`/tts`), coding tutor (`/tutor`), study guide (`/study-guide`), quiz mistake explainer (`/explain-quiz`), instructor AI quiz generator (`/generate-quiz`) |
| **Categories** | `/api/categories` | List platform course categories |
| **Courses** | `/api/courses` | List/search/filter courses, course details, instructor CRUD, instructor students & analytics |
| **Lessons & Modules** | `/api/lessons` | Module CRUD, lesson CRUD, starter code, attached materials |
| **Progress** | `/api/progress` | Enroll in course, mark lesson complete, fetch enrollment progress |
| **Exercises** | `/api/exercises` | Course exercises, submit evaluated code, submission history |
| **Quizzes** | `/api/quizzes` | Quiz & question CRUD, submit timed exam, attempt history |
| **Certificates** | `/api/certificates` | Issue eligible certificate, list student certificates, public QR verify |
| **Notifications** | `/api/notifications` | Fetch user notifications, unread counts, mark notifications as read |
| **Cloud Uploads** | `/api/upload` | Direct Cloudinary upload for avatars (`/avatar`), course banners (`/thumbnail`), and PDF/Slides materials (`/material`) |
| **Administration** | `/api/admin` | Platform KPIs, user CRUD/roles/status, course moderation, enrollments directory, categories, certificates, reports, system activity logs |

---

## Local Development Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- **MySQL 8+ / MariaDB** (e.g. XAMPP + phpMyAdmin)
- **Cloudinary Account** (Free Tier) — enable **Settings → Security → Allow delivery of PDF and ZIP files** so uploaded PDFs open cleanly in the browser
- **Google AI Studio API Key** (Free Tier) for the Gemini AI Assistant (`https://aistudio.google.com/apikey`)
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
Edit `server/.env` to match your local MySQL, Cloudinary, and Gemini API credentials:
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
GEMINI_API_KEY=your_gemini_api_key_here
```
> *Note: Do not set a hardcoded `GEMINI_MODEL` in `.env` or Render — the backend automatically discovers currently available free-tier Gemini models and handles failover.*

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
- **AI Endpoint Protection & Resilience:** All `/api/ai/*` endpoints require JWT authentication, enforce a dedicated rate limiter (`80 requests / 15 min`), apply RBAC (`instructor`/`admin`) on quiz generation, cap attachment counts/payloads (`12mb` JSON limit for base64 images/PDFs), and keep `GEMINI_API_KEY` strictly server-side.
- **Safe Cloud File Uploads:** Upload endpoints enforce JWT authentication, RBAC role restrictions, strict MIME-type allowlists, and file-size caps (5MB for images, 10MB for lesson materials), streaming directly from memory to Cloudinary without writing untrusted files to disk.
- **API Hardening:** Protected with `helmet` HTTP security headers, strict CORS origin allowlisting, controlled JSON body limits, and `express-rate-limit` brute-force protection.
- **Secret Hygiene:** Live `.env` files (database credentials, JWT secrets, Cloudinary keys, and `GEMINI_API_KEY`) are excluded via `.gitignore`; only sanitized `.env.example` templates are committed to comply with GitHub Push Protection.

![AB Education ER Diagram](./er-diagram.png)

---

## Author & License

Developed by **Abeje Zemene** as a Full-Stack Interactive E-Learning Platform Capstone Project (**AB Education**).

This project is released for educational and portfolio demonstration purposes.