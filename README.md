












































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














