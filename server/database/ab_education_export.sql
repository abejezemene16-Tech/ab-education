-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 03, 2026 at 08:19 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ab_education`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `created_at`) VALUES
(1, 'HTML & CSS', 'html-css', 'Build responsive web pages from scratch', '2026-11-28 06:07:41'),
(2, 'JavaScript', 'javascript', 'Master modern JavaScript and DOM manipulation', '2026-11-28 06:07:41'),
(4, 'Node.js & Backend', 'nodejs-backend', 'Server-side JavaScript, Express.js REST APIs, authentication, and backend architecture.', '2026-11-28 06:07:41'),
(7, 'Git & GitHub', 'git-github', 'Version control, branching, pull requests, and open-source collaboration workflows.', '2026-11-29 10:59:19'),
(8, 'AI & Machine Learning', 'ai-machine-learning', 'Build intelligent systems with machine learning, neural networks, and data science.', '2026-11-29 22:27:18'),
(9, 'Mobile App Development', 'mobile-app-development', 'Design and build cross-platform Android and iOS mobile applications.', '2026-11-29 22:27:18'),
(10, 'React.js', 'react-js', 'Build modern, component-driven single-page web applications with React 19.', '2026-11-29 22:27:18'),
(11, 'Python Programming', 'python-programming', 'Learn Python fundamentals, data structures, OOP, and backend automation from scratch.', '2026-11-29 22:27:18'),
(13, 'Database & SQL', 'database-and-sql', 'Relational database design, normalization, ER modeling, and MySQL queries.', '2026-11-30 20:26:44'),
(20, 'C#', 'c', 'It is power full programming languagr', '2026-12-02 22:42:23');

-- --------------------------------------------------------

--
-- Table structure for table `certificates`
--

CREATE TABLE `certificates` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `certificate_code` varchar(50) NOT NULL,
  `issued_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `certificates`
--

INSERT INTO `certificates` (`id`, `user_id`, `course_id`, `certificate_code`, `issued_at`) VALUES
(1, 3, 1, 'AB-2026-5E281AEB', '2026-11-29 01:05:08');

-- --------------------------------------------------------

--
-- Table structure for table `content_reports`
--

CREATE TABLE `content_reports` (
  `id` int(11) NOT NULL,
  `reported_by` int(11) NOT NULL,
  `target_type` enum('course','lesson','exercise','quiz','review') NOT NULL,
  `target_id` int(11) NOT NULL,
  `reason` text NOT NULL,
  `status` enum('pending','resolved','dismissed') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `content_reports`
--

INSERT INTO `content_reports` (`id`, `reported_by`, `target_type`, `target_id`, `reason`, `status`, `created_at`) VALUES
(1, 4, 'lesson', 1, 'Sample report: Broken external reference link in lesson materials.', 'resolved', '2026-11-29 10:42:06');

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `instructor_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `description` text NOT NULL,
  `objectives` text DEFAULT NULL,
  `thumbnail_url` varchar(255) DEFAULT NULL,
  `difficulty` enum('Beginner','Intermediate','Advanced') NOT NULL DEFAULT 'Beginner',
  `estimated_duration` varchar(50) DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'draft',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `category_id`, `instructor_id`, `title`, `slug`, `description`, `objectives`, `thumbnail_url`, `difficulty`, `estimated_duration`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 2, 'Modern HTML5 & CSS3 Mastery', 'modern-html5-css3-mastery', 'Learn to build responsive websites from scratch using Flexbox, Grid, and semantic HTML5.', 'Build 5 real-world responsive layouts', '/courses/html-css.jpg', 'Beginner', '6 hours', 'published', '2026-11-28 06:51:23', '2026-12-01 01:49:41'),
(2, 2, 2, 'JavaScript Basics', 'javascript-basics', 'This course is created for first 2019 batch  summer bootcamp students.', 'Understand basic concept of Javascript.', '/courses/javascript.jpg', 'Advanced', '4 hours', 'published', '2026-11-28 08:10:38', '2026-12-01 01:49:37'),
(3, 8, 2, 'AI & Machine Learning Fundamentals', 'ai-and-machine-learning-fundamentals', 'Master the core mathematics, algorithms, and practical workflows behind Artificial Intelligence, Supervised & Unsupervised Machine Learning, and Neural Networks.', '- Understand the difference between AI, Machine Learning, and Deep Learning\n- Clean, normalize, and split datasets into training, validation, and test sets\n- Apply Linear Regression, Logistic Classification, Decision Trees, and K-Means Clustering\n- Understand neural network layers, activation functions (ReLU, Sigmoid), and backpropagation\n- Evaluate models using Accuracy, Precision, Recall, F1-Score, and Confusion Matrices', '/courses/ai-ml.jpg', 'Intermediate', '12 hours', 'published', '2026-11-29 22:27:18', '2026-12-01 01:49:35'),
(4, 9, 2, 'Mobile App Development with React Native', 'mobile-app-development-react-native', 'Learn to design, architect, and deploy fast cross-platform Android and iOS mobile applications using React Native components, mobile navigation, local storage, and REST APIs.', '- Compare Native (Kotlin/Swift) vs Cross-Platform (React Native & Flutter) architectures\n- Build responsive mobile layouts with View, Text, ScrollView, FlatList, and Flexbox\n- Implement Stack, Tab, and Drawer navigation patterns\n- Persist user data locally and consume REST APIs with offline-ready error handling\n- Prepare signed APK/AAB and IPA builds for Google Play and Apple App Store', '/courses/mobile-dev.jpg', 'Intermediate', '10 hours', 'published', '2026-11-29 22:27:18', '2026-12-01 01:49:32'),
(5, 10, 2, 'React.js Modern Frontend Mastery', 'react-modern-frontend-mastery', 'Build scalable, interactive single-page web applications using React 19 functional components, Hooks (useState, useEffect, useContext, useRef), React Router, and Tailwind CSS.', '- Build reusable, composable UI components using JSX and Props\n- Manage local and shared application state with useState, useContext, and Custom Hooks\n- Handle side effects, API fetching, and cleanup cleanly inside useEffect\n- Implement client-side routing and Role-Based Protected Routes with React Router\n- Optimize component rendering and build production bundles with Vite', '/courses/react.jpg', 'Intermediate', '11 hours', 'published', '2026-11-29 22:27:19', '2026-12-01 01:49:43'),
(9, 11, 2, 'Python Programming Complete Guide', 'python-programming-complete-guide', 'Go from zero to confident Python developer. Master clean Python syntax, functions, lists & dictionaries, Object-Oriented Programming, file automation, and backend API basics.', '- Write clean, readable Python code using variables, loops, and conditional logic\n- Master built-in data structures: Lists, Tuples, Sets, and Dictionaries\n- Build modular programs with functions, comprehensions, and exception handling\n- Design reusable classes using Object-Oriented Programming (OOP)\n- Read/write files, parse JSON data, and automate workflows with virtual environments', '/courses/python.jpg', 'Beginner', '9 hours', 'published', '2026-11-29 22:33:53', '2026-12-01 01:49:45'),
(10, 13, 2, 'Database Design & MySQL', 'database-design-and-mysql', 'Learn how to design normalized relational databases, write efficient SQL queries, define primary/foreign keys and indexes, and power real web applications with MySQL.', 'Design ER schemas and 3NF tables, write SELECT, JOIN, GROUP BY, and CRUD queries, and enforce data integrity with constraints.', '/courses/database.jpg', 'Intermediate', '8 hours', 'published', '2026-11-30 20:26:44', '2026-12-01 01:49:50'),
(16, 7, 2, 'Git and GitHub Mastery', 'git-and-github-mastery', 'Master version control from scratch: initialize repositories, track changes, create branches, resolve merge conflicts, and collaborate on GitHub with clean commit history.', 'Understand Git snapshots and staging, manage branches and merges safely, push/pull with GitHub, and write clear team workflows.', '/courses/git-github.jpg', 'Beginner', '6 hours', 'published', '2026-11-30 20:30:18', '2026-12-02 22:41:12'),
(18, 4, 2, 'Node.js and Backend Development', 'nodejs-and-backend-development', 'Build scalable backend services using Node.js and Express.js. Cover RESTful API design, middleware, JWT authentication, MySQL integration, and error handling.', 'Build Express REST endpoints, use async/await and middleware cleanly, secure routes with authentication, and connect to MySQL.', 'https://res.cloudinary.com/ythozwkj/image/upload/v1796093091/ab-education/courses/jfwynspu09p4yq1o90tv.jpg', 'Intermediate', '10 hours', 'published', '2026-11-30 20:30:18', '2026-12-01 02:44:55');

-- --------------------------------------------------------

--
-- Table structure for table `course_modules`
--

CREATE TABLE `course_modules` (
  `id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `order_index` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `course_modules`
--

INSERT INTO `course_modules` (`id`, `course_id`, `title`, `order_index`, `created_at`) VALUES
(1, 1, 'HTML5 Foundations', 1, '2026-11-28 07:09:20'),
(2, 2, 'JavaScript Core Fundamentals', 1, '2026-11-28 22:30:40'),
(3, 2, 'Functions & DOM Interactivity', 2, '2026-11-28 22:30:40'),
(4, 1, 'Semantic HTML5 & Accessibility', 2, '2026-11-29 22:27:18'),
(5, 1, 'Modern CSS Flexbox, Grid & Responsive Design', 3, '2026-11-29 22:27:18'),
(6, 2, 'Modern ES6+ & Functional Array Methods', 3, '2026-11-29 22:27:18'),
(7, 2, 'Asynchronous JavaScript & APIs', 4, '2026-11-29 22:27:18'),
(8, 3, 'Foundations of AI & Data Preparation', 1, '2026-11-29 22:27:18'),
(9, 3, 'Core Machine Learning Algorithms', 2, '2026-11-29 22:27:18'),
(10, 3, 'Neural Networks & Model Evaluation', 3, '2026-11-29 22:27:18'),
(11, 4, 'Cross-Platform Mobile Architecture & UI', 1, '2026-11-29 22:27:19'),
(12, 4, 'Navigation, State & Local Persistence', 2, '2026-11-29 22:27:19'),
(13, 4, 'APIs, Testing & App Store Publishing', 3, '2026-11-29 22:27:19'),
(14, 5, 'React Core: JSX, Components & Props', 1, '2026-11-29 22:27:19'),
(15, 5, 'React Hooks & State Architecture', 2, '2026-11-29 22:27:19'),
(16, 5, 'Routing, Context API & Production Builds', 3, '2026-11-29 22:27:19'),
(17, 1, 'Semantic HTML5 & Accessibility', 4, '2026-11-29 22:28:07'),
(18, 1, 'Modern CSS Flexbox, Grid & Responsive Design', 5, '2026-11-29 22:28:07'),
(19, 2, 'Modern ES6+ & Functional Array Methods', 5, '2026-11-29 22:28:07'),
(20, 2, 'Asynchronous JavaScript & APIs', 6, '2026-11-29 22:28:07'),
(21, 3, 'Foundations of AI & Data Preparation', 1, '2026-11-29 22:28:08'),
(22, 3, 'Core Machine Learning Algorithms', 2, '2026-11-29 22:28:08'),
(23, 3, 'Neural Networks & Model Evaluation', 3, '2026-11-29 22:28:08'),
(24, 4, 'Cross-Platform Mobile Architecture & UI', 1, '2026-11-29 22:28:08'),
(25, 4, 'Navigation, State & Local Persistence', 2, '2026-11-29 22:28:08'),
(26, 4, 'APIs, Testing & App Store Publishing', 3, '2026-11-29 22:28:08'),
(27, 5, 'React Core: JSX, Components & Props', 1, '2026-11-29 22:28:08'),
(28, 5, 'React Hooks & State Architecture', 2, '2026-11-29 22:28:08'),
(29, 5, 'Routing, Context API & Production Builds', 3, '2026-11-29 22:28:08'),
(30, 9, 'Python Fundamentals & Control Flow', 1, '2026-11-29 22:33:53'),
(31, 9, 'Data Structures & Object-Oriented Python', 2, '2026-11-29 22:33:53'),
(32, 9, 'Files, Virtual Environments & Automation', 3, '2026-11-29 22:33:53'),
(35, 10, 'Module 1: Relational Modeling & Table Design', 1, '2026-11-30 20:26:45'),
(36, 10, 'Module 2: SQL Queries, Joins & Indexes', 2, '2026-11-30 20:26:45'),
(43, 16, 'Module 1: Git Fundamentals & Local Workflow', 1, '2026-11-30 20:30:18'),
(44, 16, 'Module 2: Branching, Merging & GitHub Collaboration', 2, '2026-11-30 20:30:18'),
(45, 18, 'Module 1: Node.js Runtime & Express REST APIs', 1, '2026-11-30 20:30:18'),
(46, 18, 'Module 2: Authentication, Middleware & MySQL Integration', 2, '2026-11-30 20:30:18'),
(47, 1, 'Deep Dive: HTML5 & CSS3 Mastery Notes', 10, '2026-11-30 21:19:28'),
(48, 2, 'Deep Dive: JavaScript Core & Async Mastery Notes', 10, '2026-11-30 21:19:28'),
(49, 4, 'Deep Dive: React Architecture & Hooks Mastery Notes', 10, '2026-11-30 21:19:28'),
(50, 9, 'Deep Dive: Python Data Structures & OOP Mastery Notes', 10, '2026-11-30 21:19:28'),
(51, 4, 'Deep Dive: Mobile Architecture & Performance Notes', 10, '2026-11-30 21:19:29'),
(52, 3, 'Deep Dive: AI & Machine Learning Engineering Notes', 10, '2026-11-30 21:19:29'),
(53, 16, 'Deep Dive: Git Internals & Team Workflow Notes', 10, '2026-11-30 21:19:29'),
(54, 10, 'Deep Dive: Indexing, Transactions & SQL Tuning Notes', 10, '2026-11-30 21:19:29'),
(55, 18, 'Deep Dive: Production Node.js & API Security Notes', 10, '2026-11-30 21:19:29');

-- --------------------------------------------------------

--
-- Table structure for table `course_reviews`
--

CREATE TABLE `course_reviews` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` between 1 and 5),
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `enrolled_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `enrollments`
--

INSERT INTO `enrollments` (`id`, `user_id`, `course_id`, `enrolled_at`) VALUES
(1, 1, 1, '2026-11-28 07:14:54'),
(2, 3, 1, '2026-11-28 08:28:48'),
(3, 3, 2, '2026-11-28 08:31:32'),
(4, 3, 5, '2026-11-29 22:34:51'),
(5, 3, 4, '2026-11-29 22:36:23'),
(6, 3, 16, '2026-11-30 20:46:26'),
(7, 5, 16, '2026-11-30 20:57:00'),
(8, 5, 5, '2026-11-30 20:57:21'),
(9, 5, 3, '2026-11-30 20:58:23'),
(10, 5, 1, '2026-11-30 21:27:15'),
(11, 3, 18, '2026-12-02 08:19:17'),
(12, 6, 16, '2026-12-02 20:47:51'),
(13, 7, 1, '2026-12-02 22:16:27'),
(14, 7, 4, '2026-12-02 22:17:46'),
(15, 3, 10, '2026-12-03 05:18:48');

-- --------------------------------------------------------

--
-- Table structure for table `exercises`
--

CREATE TABLE `exercises` (
  `id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `lesson_id` int(11) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `instructions` text NOT NULL,
  `exercise_type` enum('html','css','javascript','combined') NOT NULL DEFAULT 'html',
  `starter_html` text DEFAULT NULL,
  `starter_css` text DEFAULT NULL,
  `starter_js` text DEFAULT NULL,
  `validation_rules` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`validation_rules`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `exercises`
--

INSERT INTO `exercises` (`id`, `course_id`, `lesson_id`, `title`, `instructions`, `exercise_type`, `starter_html`, `starter_css`, `starter_js`, `validation_rules`, `created_at`) VALUES
(2, 1, 1, 'Build a Styled Welcome Banner', 'Create an <h1> tag containing the text \'AB Education\', and style it in CSS using the color property.', 'combined', '<!-- Write your heading here -->\n', '/* Style your heading here */\n', '', '[{\"type\":\"html_tag\",\"value\":\"h1\",\"message\":\"Include an <h1> heading tag\"},{\"type\":\"html_text\",\"value\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\"},{\"type\":\"css_property\",\"value\":\"color\",\"message\":\"Set a CSS color property\"}]', '2026-11-28 20:00:40'),
(3, 2, NULL, 'Interactive Welcome Card & Console Log', '1. Add a <button> element inside index.html.\n2. Style the button in styles.css using background-color.\n3. In script.js, log the exact text \"AB Education Ready\" to the console.', 'combined', '<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <!-- Add your button below -->\n</div>', '.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}', '// Use console.log() below', '[{\"type\":\"html_tag\",\"value\":\"button\",\"message\":\"Add a <button> element in index.html\"},{\"type\":\"css_property\",\"value\":\"background-color\",\"message\":\"Use background-color in styles.css\"},{\"type\":\"console_output\",\"value\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\"}]', '2026-11-28 21:06:40'),
(4, 2, 2, 'Variables & Console Output Challenge', '1. In script.js, declare a variable named studentName.\n2. Use console.log() to print \"Welcome to JavaScript\".\n3. Click Run Code, then click Submit & Grade.', 'javascript', '<p>Write your JavaScript in the <strong>script.js</strong> tab and click Run Code!</p>', 'p { font-family: sans-serif; color: #334155; }', '// Declare studentName and log \"Welcome to JavaScript\"\n', '[{\"type\":\"js_contains\",\"value\":\"studentName\",\"message\":\"Declare a variable named studentName in script.js\"},{\"type\":\"js_contains\",\"value\":\"console.log\",\"message\":\"Use console.log() in script.js\"},{\"type\":\"console_output\",\"value\":\"Welcome to JavaScript\",\"message\":\"Log Welcome to JavaScript to the console\"}]', '2026-11-28 22:30:41'),
(5, 2, 5, 'Interactive DOM Button Challenge', '1. Add a <button> element in index.html.\n2. Attach an event listener using addEventListener in script.js.\n3. Log \"Button ready\" to the console.', 'combined', '<h2 id=\"title\">DOM Practice</h2>\n<!-- Add your button below -->\n', 'button { background-color: #2563EB; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; }', '// Use addEventListener and log \"Button ready\"\n', '[{\"type\":\"html_tag\",\"value\":\"button\",\"message\":\"Add a <button> element in index.html\"},{\"type\":\"js_contains\",\"value\":\"addEventListener\",\"message\":\"Use addEventListener in script.js\"},{\"type\":\"console_output\",\"value\":\"Button ready\",\"message\":\"Log Button ready to the console\"}]', '2026-11-28 22:30:41'),
(6, 1, NULL, 'Build a Responsive Flexbox Navbar', 'Create a <nav> element containing an <a> link with the text \"Courses\", and style the navigation bar using display: flex and justify-content in style.css.', 'combined', '<nav class=\"navbar\">\n  <span>AB Education</span>\n  <!-- Add your link here -->\n</nav>', '.navbar {\n  padding: 16px;\n  background: #1e3a8a;\n  color: white;\n}', '', '[{\"type\":\"html_tag\",\"value\":\"nav\",\"message\":\"Include a semantic <nav> element\"},{\"type\":\"html_tag\",\"value\":\"a\",\"message\":\"Add an <a> anchor link inside the navbar\"},{\"type\":\"html_text\",\"value\":\"Courses\",\"message\":\"Include the link text Courses\"},{\"type\":\"css_property\",\"value\":\"display\",\"message\":\"Use the display property in CSS\"},{\"type\":\"css_contains\",\"value\":\"display:flex\",\"message\":\"Set display: flex on the navbar\"}]', '2026-11-29 22:27:18'),
(7, 2, NULL, 'Filter Passing Scores with ES6', 'Use the .filter() array method in script.js to keep scores >= 70 from the scores array, and log the count of passed scores using console.log() so the console outputs \"3\".', 'javascript', '<h3>Filter Challenge</h3>', '', 'const scores = [45, 78, 92, 60, 85];\n// Filter scores >= 70 and log passed.length\n', '[{\"type\":\"js_contains\",\"value\":\".filter(\",\"message\":\"Use the .filter() array method\"},{\"type\":\"js_contains\",\"value\":\"console.log\",\"message\":\"Log the result using console.log\"},{\"type\":\"console_output\",\"value\":\"3\",\"message\":\"Console output must include 3 (the count of passing scores)\"}]', '2026-11-29 22:27:18'),
(8, 3, NULL, 'Implement the ReLU Activation Function', 'Write a function named relu(x) in script.js that returns Math.max(0, x). Call console.log(relu(-5), relu(7)) so the console outputs \"0 7\".', 'javascript', '<h3>ReLU Activation Lab</h3>', '', '// Implement relu(x) using Math.max(0, x)\n', '[{\"type\":\"js_contains\",\"value\":\"relu\",\"message\":\"Define a function named relu\"},{\"type\":\"js_contains\",\"value\":\"math.max\",\"message\":\"Use Math.max(0, x) for ReLU\"},{\"type\":\"console_output\",\"value\":\"0 7\",\"message\":\"Console output must include 0 7\"}]', '2026-11-29 22:27:18'),
(9, 3, NULL, 'Compute Classification Accuracy', 'Calculate accuracy from TP=40, TN=40, FP=10, FN=10 in script.js and log the percentage using console.log() so the output includes \"80\".', 'javascript', '<h3>Metrics Evaluation Lab</h3>', '', 'const tp = 40, tn = 40, fp = 10, fn = 10;\n// Compute accuracy percentage and log it\n', '[{\"type\":\"js_contains\",\"value\":\"console.log\",\"message\":\"Log the accuracy with console.log\"},{\"type\":\"console_output\",\"value\":\"80\",\"message\":\"Console output must include 80\"}]', '2026-11-29 22:27:18'),
(10, 4, NULL, 'Design a Mobile Bottom Tab Bar', 'Build a mobile bottom navigation bar using a <nav> element containing at least two <button> elements (\"Home\" and \"Courses\") and style it with display: flex in style.css.', 'combined', '<nav class=\"bottom-tabs\">\n  <!-- Add Home and Courses buttons -->\n</nav>', '.bottom-tabs {\n  background: #0f172a;\n  padding: 12px;\n  border-radius: 16px;\n}', '', '[{\"type\":\"html_tag\",\"value\":\"nav\",\"message\":\"Wrap tabs inside a <nav> element\"},{\"type\":\"html_tag\",\"value\":\"button\",\"message\":\"Use <button> elements for tab items\"},{\"type\":\"html_text\",\"value\":\"Home\",\"message\":\"Include a Home tab label\"},{\"type\":\"css_contains\",\"value\":\"display:flex\",\"message\":\"Use display: flex to align tabs horizontally\"}]', '2026-11-29 22:27:19'),
(11, 4, NULL, 'Mobile Screen Navigator Function', 'In script.js, write a function navigate(screen) that logs \"Navigating to \" + screen using console.log(), and call navigate(\"Profile\") so the console outputs \"Navigating to Profile\".', 'javascript', '<h3>Screen Navigation Lab</h3>', '', '// Define navigate(screen) and call navigate(\"Profile\")\n', '[{\"type\":\"js_contains\",\"value\":\"function navigate\",\"message\":\"Define a function named navigate\"},{\"type\":\"console_output\",\"value\":\"Navigating to Profile\",\"message\":\"Console must output Navigating to Profile\"}]', '2026-11-29 22:27:19'),
(14, 1, NULL, 'Build a Responsive Flexbox Navbar', 'Create a <nav> element containing an <a> link with the text \"Courses\", and style the navigation bar using display: flex and justify-content in style.css.', 'combined', '<nav class=\"navbar\">\n  <span>AB Education</span>\n  <!-- Add your link here -->\n</nav>', '.navbar {\n  padding: 16px;\n  background: #1e3a8a;\n  color: white;\n}', '', '[{\"type\":\"html_tag\",\"value\":\"nav\",\"message\":\"Include a semantic <nav> element\"},{\"type\":\"html_tag\",\"value\":\"a\",\"message\":\"Add an <a> anchor link inside the navbar\"},{\"type\":\"html_text\",\"value\":\"Courses\",\"message\":\"Include the link text Courses\"},{\"type\":\"css_property\",\"value\":\"display\",\"message\":\"Use the display property in CSS\"},{\"type\":\"css_contains\",\"value\":\"display:flex\",\"message\":\"Set display: flex on the navbar\"}]', '2026-11-29 22:28:07'),
(15, 2, NULL, 'Filter Passing Scores with ES6', 'Use the .filter() array method in script.js to keep scores >= 70 from the scores array, and log the count of passed scores using console.log() so the console outputs \"3\".', 'javascript', '<h3>Filter Challenge</h3>', '', 'const scores = [45, 78, 92, 60, 85];\n// Filter scores >= 70 and log passed.length\n', '[{\"type\":\"js_contains\",\"value\":\".filter(\",\"message\":\"Use the .filter() array method\"},{\"type\":\"js_contains\",\"value\":\"console.log\",\"message\":\"Log the result using console.log\"},{\"type\":\"console_output\",\"value\":\"3\",\"message\":\"Console output must include 3 (the count of passing scores)\"}]', '2026-11-29 22:28:07'),
(16, 3, NULL, 'Implement the ReLU Activation Function', 'Write a function named relu(x) in script.js that returns Math.max(0, x). Call console.log(relu(-5), relu(7)) so the console outputs \"0 7\".', 'javascript', '<h3>ReLU Activation Lab</h3>', '', '// Implement relu(x) using Math.max(0, x)\n', '[{\"type\":\"js_contains\",\"value\":\"relu\",\"message\":\"Define a function named relu\"},{\"type\":\"js_contains\",\"value\":\"math.max\",\"message\":\"Use Math.max(0, x) for ReLU\"},{\"type\":\"console_output\",\"value\":\"0 7\",\"message\":\"Console output must include 0 7\"}]', '2026-11-29 22:28:08'),
(17, 3, NULL, 'Compute Classification Accuracy', 'Calculate accuracy from TP=40, TN=40, FP=10, FN=10 in script.js and log the percentage using console.log() so the output includes \"80\".', 'javascript', '<h3>Metrics Evaluation Lab</h3>', '', 'const tp = 40, tn = 40, fp = 10, fn = 10;\n// Compute accuracy percentage and log it\n', '[{\"type\":\"js_contains\",\"value\":\"console.log\",\"message\":\"Log the accuracy with console.log\"},{\"type\":\"console_output\",\"value\":\"80\",\"message\":\"Console output must include 80\"}]', '2026-11-29 22:28:08'),
(18, 4, NULL, 'Design a Mobile Bottom Tab Bar', 'Build a mobile bottom navigation bar using a <nav> element containing at least two <button> elements (\"Home\" and \"Courses\") and style it with display: flex in style.css.', 'combined', '<nav class=\"bottom-tabs\">\n  <!-- Add Home and Courses buttons -->\n</nav>', '.bottom-tabs {\n  background: #0f172a;\n  padding: 12px;\n  border-radius: 16px;\n}', '', '[{\"type\":\"html_tag\",\"value\":\"nav\",\"message\":\"Wrap tabs inside a <nav> element\"},{\"type\":\"html_tag\",\"value\":\"button\",\"message\":\"Use <button> elements for tab items\"},{\"type\":\"html_text\",\"value\":\"Home\",\"message\":\"Include a Home tab label\"},{\"type\":\"css_contains\",\"value\":\"display:flex\",\"message\":\"Use display: flex to align tabs horizontally\"}]', '2026-11-29 22:28:08'),
(19, 4, NULL, 'Mobile Screen Navigator Function', 'In script.js, write a function navigate(screen) that logs \"Navigating to \" + screen using console.log(), and call navigate(\"Profile\") so the console outputs \"Navigating to Profile\".', 'javascript', '<h3>Screen Navigation Lab</h3>', '', '// Define navigate(screen) and call navigate(\"Profile\")\n', '[{\"type\":\"js_contains\",\"value\":\"function navigate\",\"message\":\"Define a function named navigate\"},{\"type\":\"console_output\",\"value\":\"Navigating to Profile\",\"message\":\"Console must output Navigating to Profile\"}]', '2026-11-29 22:28:08'),
(22, 5, NULL, 'Immutable State Update Challenge', 'In script.js, create a new array updatedCourses by using the spread operator (...) to add \"React\" to the existing courses array without calling .push(), then log updatedCourses.join(\", \") so the console outputs \"HTML, CSS, React\".', 'javascript', '<h3>Immutable State Lab</h3>', '', 'const courses = [\"HTML\", \"CSS\"];\n// Create updatedCourses using spread syntax [...] and log it\n', '[{\"type\":\"js_contains\",\"value\":\"...courses\",\"message\":\"Use the spread operator (...courses) for immutability\"},{\"type\":\"console_output\",\"value\":\"HTML, CSS, React\",\"message\":\"Console must output HTML, CSS, React\"}]', '2026-11-29 22:33:52'),
(23, 5, NULL, 'Render a Component Badge in HTML & CSS', 'Create a <div> with class=\"react-badge\" containing an <h2> with text \"React 19\" and style it with border-radius in style.css.', 'combined', '<!-- Add your react-badge div with h2 here -->\n', '.react-badge {\n  background: #0f172a;\n  color: #38bdf8;\n  padding: 16px;\n}', '', '[{\"type\":\"html_attr\",\"value\":\"react-badge\",\"message\":\"Include the react-badge class on your div\"},{\"type\":\"html_tag\",\"value\":\"h2\",\"message\":\"Add an <h2> heading\"},{\"type\":\"html_text\",\"value\":\"React 19\",\"message\":\"Include text React 19\"},{\"type\":\"css_property\",\"value\":\"border-radius\",\"message\":\"Add border-radius styling in CSS\"}]', '2026-11-29 22:33:52'),
(24, 9, NULL, 'Build a Python Quick-Reference Card', 'Create a <section> containing an <h2> with the text \"Python Data Structures\" and a <ul> list with at least one <li> item. Add padding in style.css.', 'combined', '<section class=\"py-card\">\n  <!-- Add h2 and ul/li here -->\n</section>', '.py-card {\n  background: #0f172a;\n  color: #f8fafc;\n  border-radius: 12px;\n}', '', '[{\"type\":\"html_tag\",\"value\":\"section\",\"message\":\"Include a <section> container\"},{\"type\":\"html_tag\",\"value\":\"h2\",\"message\":\"Add an <h2> heading\"},{\"type\":\"html_text\",\"value\":\"Python Data Structures\",\"message\":\"Heading text must include Python Data Structures\"},{\"type\":\"html_tag\",\"value\":\"li\",\"message\":\"Add at least one <li> list item\"},{\"type\":\"css_property\",\"value\":\"padding\",\"message\":\"Add padding in style.css\"}]', '2026-11-29 22:33:53'),
(25, 9, NULL, 'Simulate Python List Comprehension Logic', 'In script.js, compute the squares of [1, 2, 3, 4] using .map() and log the result with console.log() so the console outputs \"1,4,9,16\".', 'javascript', '<h3>List Comprehension Logic</h3>', '', 'const nums = [1, 2, 3, 4];\n// Map to squares and log squares.join(\",\")\n', '[{\"type\":\"js_contains\",\"value\":\".map(\",\"message\":\"Use .map() to transform the list\"},{\"type\":\"console_output\",\"value\":\"1,4,9,16\",\"message\":\"Console must output 1,4,9,16\"}]', '2026-11-29 22:33:53'),
(28, 10, 67, 'SQL SELECT Query Card', 'Write a paragraph or code block containing \"SELECT\" and \"FROM\" inside a styled container.', 'combined', '<div><p></p></div>', 'p { color: #1d4ed8; }', '', '[{\"type\": \"html_text\", \"value\": \"SELECT\", \"message\": \"Include SELECT in your SQL note\"}, {\"type\": \"css_property\", \"value\": \"color\", \"message\": \"Style text with CSS color property\"}]', '2026-11-30 20:26:45'),
(29, 10, 67, 'Database Connection Log', 'Use console.log() to print \"MySQL Connected\".', 'javascript', '', '', '', '[{\"type\": \"console_output\", \"value\": \"MySQL Connected\", \"message\": \"Log \\\"MySQL Connected\\\" to console\"}]', '2026-11-30 20:26:45'),
(36, 16, 76, 'Git Workflow Card Challenge', 'Create an <h2> heading containing \"Git Workflow\" and a <button> element.', 'html', '<div></div>', '', '', '[{\"type\": \"html_tag\", \"value\": \"h2\", \"message\": \"Include an <h2> heading tag\"}, {\"type\": \"html_text\", \"value\": \"Git Workflow\", \"message\": \"Display the text \\\"Git Workflow\\\"\"}]', '2026-11-30 20:30:19'),
(37, 16, 76, 'Git Status Console Simulation', 'Log a message containing \"commit\" in the console using console.log().', 'javascript', '', '', '', '[{\"type\": \"js_contains\", \"value\": \"console.log\", \"message\": \"Use console.log() in JavaScript\"}, {\"type\": \"console_output\", \"value\": \"commit\", \"message\": \"Output text containing \\\"commit\\\"\"}]', '2026-11-30 20:30:19'),
(38, 18, 79, 'REST API Route Summary', 'Create an <h3> heading and display an \"/api\" endpoint route.', 'html', '<div></div>', '', '', '[{\"type\": \"html_tag\", \"value\": \"h3\", \"message\": \"Add an <h3> heading\"}, {\"type\": \"html_text\", \"value\": \"/api\", \"message\": \"Include an /api route in your output\"}]', '2026-11-30 20:30:19'),
(39, 18, 79, 'Backend Server Startup Log', 'Log a message containing \"Server running\" using console.log().', 'javascript', '', '', '', '[{\"type\": \"console_output\", \"value\": \"Server running\", \"message\": \"Print \\\"Server running\\\" in console\"}]', '2026-11-30 20:30:19');

-- --------------------------------------------------------

--
-- Table structure for table `exercise_submissions`
--

CREATE TABLE `exercise_submissions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `exercise_id` int(11) NOT NULL,
  `submitted_html` text DEFAULT NULL,
  `submitted_css` text DEFAULT NULL,
  `submitted_js` text DEFAULT NULL,
  `status` enum('passed','failed') NOT NULL,
  `feedback` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`feedback`)),
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `exercise_submissions`
--

INSERT INTO `exercise_submissions` (`id`, `user_id`, `exercise_id`, `submitted_html`, `submitted_css`, `submitted_js`, `status`, `feedback`, `submitted_at`) VALUES
(5, 2, 3, '<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <!-- Add your button below -->\n</div>', '.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}', '// Use console.log() below', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"button\",\"message\":\"Add a <button> element in index.html\",\"passed\":false},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"background-color\",\"message\":\"Use background-color in styles.css\",\"passed\":false},{\"rule_index\":3,\"type\":\"console_output\",\"expected\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\",\"passed\":false}]', '2026-11-28 21:07:30'),
(6, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n', '', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":false}]', '2026-11-28 21:12:18'),
(7, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', '', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:12:49'),
(8, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:13:15'),
(9, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:13:25'),
(10, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:14:42'),
(11, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> This is the final project to do E-Learning platform </h1>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:15:58'),
(12, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> This is the final project to do E-Learning platform </h1>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:16:29'),
(13, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> This is the final project to do E-Learning platform </h1>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:16:47'),
(14, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> This is the final project to do E-Learning platform </h1>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:19:06'),
(15, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:19:55'),
(16, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:20:31'),
(17, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> Hello every one<h1/>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:21:33'),
(18, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> Hello every one<h1/>\n  <h1>Welcome to AB Education</h1>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":true},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:29:09'),
(19, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> Hello every one<h1/>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":false},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 21:31:40'),
(20, 3, 3, '<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <!-- Add your button below -->\n</div>', '.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}', '// Use console.log() below', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"button\",\"message\":\"Add a <button> element in index.html\",\"passed\":false},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"background-color\",\"message\":\"Use background-color in styles.css\",\"passed\":false},{\"rule_index\":3,\"type\":\"console_output\",\"expected\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\",\"passed\":false}]', '2026-11-28 22:05:04'),
(21, 3, 3, '<div class=\"card\">\n  <h2>Welcome Student</h2>\n  <!-- Add your button below -->\n</div>', '.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}', '// Use console.log() below', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"button\",\"message\":\"Add a <button> element in index.html\",\"passed\":false},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"background-color\",\"message\":\"Use background-color in styles.css\",\"passed\":false},{\"rule_index\":3,\"type\":\"console_output\",\"expected\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\",\"passed\":false}]', '2026-11-28 22:08:03'),
(22, 3, 3, '<button>Sample button</button>', 'button {\n  background-color: #2563EB;\n}', 'console.log(\"AB Education Ready\");', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"button\",\"message\":\"Add a <button> element in index.html\",\"passed\":true},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"background-color\",\"message\":\"Use background-color in styles.css\",\"passed\":true},{\"rule_index\":3,\"type\":\"console_output\",\"expected\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\",\"passed\":true}]', '2026-11-28 22:08:44'),
(23, 3, 2, '<!-- Write your heading here -->\n<div class=\"card\">\n  <h1> AB Education<h1/>\n  <h2>Welcome Student</h2>\n  <button class=\"btn\">Start Coding</button>\n</div>', '/* Style your heading here */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  border: 1px solid #cbd5e1;\n}\n.btn {\n  background-color: #2563EB;\n  color: white;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 8px;\n  cursor: pointer;\n}', 'console.log(\"AB Education Ready\");', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h1\",\"message\":\"Include an <h1> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"AB Education\",\"message\":\"Display the text \'AB Education\'\",\"passed\":true},{\"rule_index\":3,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Set a CSS color property\",\"passed\":true}]', '2026-11-28 22:21:53'),
(24, 3, 3, '<button>Sample button</button>', 'button {\n  background-color: #2563EB;\n}', 'console.log(\"AB Education Ready\");', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"button\",\"message\":\"Add a <button> element in index.html\",\"passed\":true},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"background-color\",\"message\":\"Use background-color in styles.css\",\"passed\":true},{\"rule_index\":3,\"type\":\"console_output\",\"expected\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\",\"passed\":true}]', '2026-11-28 22:22:48'),
(25, 2, 3, '<button>Sample button</button>', 'button {\n  background-color: #2563EB;\n}', 'console.log(\"AB Education Ready\");', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"button\",\"message\":\"Add a <button> element in index.html\",\"passed\":true},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"background-color\",\"message\":\"Use background-color in styles.css\",\"passed\":true},{\"rule_index\":3,\"type\":\"console_output\",\"expected\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\",\"passed\":true}]', '2026-11-29 00:08:21'),
(26, 5, 36, '<h2>Git Workflow</h2>', '', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h2\",\"message\":\"Include an <h2> heading tag\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"Git Workflow\",\"message\":\"Display the text \\\"Git Workflow\\\"\",\"passed\":true}]', '2026-11-30 22:00:40'),
(27, 2, 38, '<div></div>', '', '', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h3\",\"message\":\"Add an <h3> heading\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"/api\",\"message\":\"Include an /api route in your output\",\"passed\":false}]', '2026-12-02 08:38:24'),
(28, 2, 38, '<h3>/api</h3>', '', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h3\",\"message\":\"Add an <h3> heading\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"/api\",\"message\":\"Include an /api route in your output\",\"passed\":true}]', '2026-12-02 08:38:59'),
(29, 2, 38, '<h3>/api</h3>', '', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h3\",\"message\":\"Add an <h3> heading\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"/api\",\"message\":\"Include an /api route in your output\",\"passed\":true}]', '2026-12-02 08:39:03'),
(30, 2, 38, '<div></div>', '', '', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h3\",\"message\":\"Add an <h3> heading\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"/api\",\"message\":\"Include an /api route in your output\",\"passed\":false}]', '2026-12-02 08:39:27'),
(31, 2, 38, '<h3>/api</h3>', '', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"h3\",\"message\":\"Add an <h3> heading\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_text\",\"expected\":\"/api\",\"message\":\"Include an /api route in your output\",\"passed\":true}]', '2026-12-02 08:39:43'),
(32, 3, 6, '<nav class=\"navbar\">\n  <span>AB Education</span>\n  <!-- Add your link here -->\n</nav>', '.navbar {\n  padding: 16px;\n  background: #1e3a8a;\n  color: white;\n}', '', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"nav\",\"message\":\"Include a semantic <nav> element\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_tag\",\"expected\":\"a\",\"message\":\"Add an <a> anchor link inside the navbar\",\"passed\":false},{\"rule_index\":3,\"type\":\"html_text\",\"expected\":\"Courses\",\"message\":\"Include the link text Courses\",\"passed\":false},{\"rule_index\":4,\"type\":\"css_property\",\"expected\":\"display\",\"message\":\"Use the display property in CSS\",\"passed\":false},{\"rule_index\":5,\"type\":\"css_contains\",\"expected\":\"display:flex\",\"message\":\"Set display: flex on the navbar\",\"passed\":false}]', '2026-12-02 21:57:46'),
(33, 3, 6, '<na class=\"navbar\">\n  <span>AB Education</span>\n  <!-- Add your link here -->\n</nav>', '.navbar {\n  padding: 16px;\n  background: #1e3a8a;\n  color: white;\n}', '', 'failed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"nav\",\"message\":\"Include a semantic <nav> element\",\"passed\":false},{\"rule_index\":2,\"type\":\"html_tag\",\"expected\":\"a\",\"message\":\"Add an <a> anchor link inside the navbar\",\"passed\":false},{\"rule_index\":3,\"type\":\"html_text\",\"expected\":\"Courses\",\"message\":\"Include the link text Courses\",\"passed\":false},{\"rule_index\":4,\"type\":\"css_property\",\"expected\":\"display\",\"message\":\"Use the display property in CSS\",\"passed\":false},{\"rule_index\":5,\"type\":\"css_contains\",\"expected\":\"display:flex\",\"message\":\"Set display: flex on the navbar\",\"passed\":false}]', '2026-12-02 21:58:06'),
(34, 3, 6, '<nav>Courses</nav>\n<a>Sample a</a>', 'nav {\n  display: flex;\n  display:flex;\n}', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"nav\",\"message\":\"Include a semantic <nav> element\",\"passed\":true},{\"rule_index\":2,\"type\":\"html_tag\",\"expected\":\"a\",\"message\":\"Add an <a> anchor link inside the navbar\",\"passed\":true},{\"rule_index\":3,\"type\":\"html_text\",\"expected\":\"Courses\",\"message\":\"Include the link text Courses\",\"passed\":true},{\"rule_index\":4,\"type\":\"css_property\",\"expected\":\"display\",\"message\":\"Use the display property in CSS\",\"passed\":true},{\"rule_index\":5,\"type\":\"css_contains\",\"expected\":\"display:flex\",\"message\":\"Set display: flex on the navbar\",\"passed\":true}]', '2026-12-02 21:58:20'),
(35, 3, 28, '<p>SELECT</p>', 'body {\n  color: #2563EB;\n}', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_text\",\"expected\":\"SELECT\",\"message\":\"Include SELECT in your SQL note\",\"passed\":true},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Style text with CSS color property\",\"passed\":true}]', '2026-12-03 05:20:08'),
(36, 3, 28, '<p>SELECT<p>', 'body {\n  color: #2563EB;\n}', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_text\",\"expected\":\"SELECT\",\"message\":\"Include SELECT in your SQL note\",\"passed\":true},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Style text with CSS color property\",\"passed\":true}]', '2026-12-03 05:20:20'),
(37, 3, 28, '<p>SELECT<p>', 'body {\n  color: #2563EB;\n}', '', 'passed', '[{\"rule_index\":1,\"type\":\"html_text\",\"expected\":\"SELECT\",\"message\":\"Include SELECT in your SQL note\",\"passed\":true},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"color\",\"message\":\"Style text with CSS color property\",\"passed\":true}]', '2026-12-03 05:20:45');

-- --------------------------------------------------------

--
-- Table structure for table `lessons`
--

CREATE TABLE `lessons` (
  `id` int(11) NOT NULL,
  `module_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `content` longtext NOT NULL,
  `starter_html` text DEFAULT NULL,
  `starter_css` text DEFAULT NULL,
  `starter_js` text DEFAULT NULL,
  `order_index` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lessons`
--

INSERT INTO `lessons` (`id`, `module_id`, `title`, `content`, `starter_html`, `starter_css`, `starter_js`, `order_index`, `created_at`, `updated_at`) VALUES
(1, 1, 'Introduction to Semantic HTML', 'Semantic HTML tags like <header>, <main>, <article>, and <footer> give meaning to your web page structure and improve accessibility.', '<header>\n  <h1>Welcome to AB Education</h1>\n</header>', 'h1 { color: #2563EB; }', '', 1, '2026-11-28 07:11:17', '2026-12-01 02:55:11'),
(2, 2, 'Variables, Data Types & Console Output', 'JavaScript uses let and const to store data in variables.\n\n- Use const for values that should not be reassigned.\n- Use let for values that change over time.\n- Use console.log() to inspect values and debug your code.\n\nTry changing the values in script.js and click Run Code to see the output in the Console below!', '<h2>JavaScript Variables</h2>\n<p>Check the Console panel below after clicking <strong>Run Code</strong>.</p>', 'h2 { color: #2563EB; }\np { color: #475569; }', 'const platform = \"AB Education\";\nlet score = 100;\n\nconsole.log(\"Welcome to\", platform);\nconsole.log(\"Initial Score:\", score);\n\nscore = score + 25;\nconsole.log(\"Updated Score:\", score);', 1, '2026-11-28 22:30:40', '2026-11-28 22:30:40'),
(3, 2, 'Conditionals (if/else) & Loops', 'Control flow lets your program make decisions and repeat tasks.\n\n1. if / else statements run different code blocks based on a condition.\n2. for loops repeat an action a specific number of times.\n\nExperiment with the score value in script.js and click Run Code.', '<h2>Control Flow Practice</h2>\n<p>Edit the score variable in <code>script.js</code> and observe the console output.</p>', 'h2 { color: #0f172a; }', 'const score = 85;\n\nif (score >= 70) {\n  console.log(\"Result: Passed!\");\n} else {\n  console.log(\"Result: Keep practicing!\");\n}\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(\"Loop step:\", i);\n}', 2, '2026-11-28 22:30:40', '2026-11-28 22:30:40'),
(4, 3, 'Functions & Arrow Functions (ES6)', 'Functions are reusable blocks of code that perform a specific task.\n\nYou can write traditional function declarations or modern ES6 arrow functions (=>). Functions accept parameters and return computed results.', '<h2>JavaScript Functions</h2>\n<p>Run the code to see function return values in the Console.</p>', 'h2 { color: #2563EB; }', 'function greet(studentName) {\n  return \"Hello, \" + studentName + \"! Ready to code?\";\n}\n\nconst multiply = (a, b) => a * b;\n\nconsole.log(greet(\"Abeje\"));\nconsole.log(\"6 x 7 =\", multiply(6, 7));', 1, '2026-11-28 22:30:40', '2026-11-28 22:30:40'),
(5, 3, 'DOM Manipulation & Event Listeners', 'The Document Object Model (DOM) allows JavaScript to dynamically update HTML elements and respond to user interactions like clicks.\n\nUse document.getElementById() to select an element and addEventListener(\"click\", ...) to react when the user clicks it.', '<div class=\"card\">\n  <h2 id=\"heading\">Click the button below</h2>\n  <button id=\"actionBtn\">Click Me</button>\n</div>', '.card { padding: 18px; border: 1px solid #cbd5e1; border-radius: 12px; }\nbutton { background-color: #2563EB; color: white; border: none; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: 600; }', 'const btn = document.getElementById(\"actionBtn\");\nconst heading = document.getElementById(\"heading\");\nlet clicks = 0;\n\nbtn.addEventListener(\"click\", () => {\n  clicks++;\n  heading.textContent = \"Button clicked \" + clicks + \" time(s)!\";\n  console.log(\"Total clicks:\", clicks);\n});', 2, '2026-11-28 22:30:40', '2026-11-28 22:30:40'),
(6, 4, 'Semantic HTML5 Structure & SEO Best Practices', 'Semantic HTML uses meaningful tags such as <header>, <nav>, <main>, <article>, <section>, and <footer> instead of generic <div> containers.\n\nWhy Semantic HTML Matters:\n1. Accessibility: Screen readers jump directly to landmarks like <nav> and <main>.\n2. SEO: Search engines understand page hierarchy and primary topics more accurately.\n3. Maintainability: Teams can read and style layouts with far less confusion.\n\nBest Practice:\nUse only one <h1> per page for the main title, keep heading levels sequential (h1 -> h2 -> h3), and always provide meaningful alt text for images.', '<header class=\"site-header\">\n  <h1>AB Web Academy</h1>\n  <nav>\n    <a href=\"#lessons\">Lessons</a>\n    <a href=\"#projects\">Projects</a>\n  </nav>\n</header>\n<main>\n  <article>\n    <h2>Why Semantic Tags Matter</h2>\n    <p>Clean markup improves accessibility and search rankings.</p>\n  </article>\n</main>', 'body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; }\n.site-header { display: flex; justify-content: space-between; align-items: center; background: #1d4ed8; color: white; padding: 14px 20px; border-radius: 12px; }\nnav a { color: #fde047; margin-left: 14px; text-decoration: none; font-weight: 600; }\narticle { background: white; padding: 20px; border-radius: 12px; margin-top: 16px; border: 1px solid #e2e8f0; }', '', 1, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(7, 4, 'HTML5 Forms, Input Types & Native Validation', 'Modern HTML5 forms reduce boilerplate JavaScript by providing built-in input types and validation attributes.\n\nKey Input Types:\n- type=\"email\": validates email format and shows an email keyboard on mobile.\n- type=\"number\", type=\"date\", type=\"url\", type=\"password\".\n\nEssential Validation Attributes:\n- required: prevents empty submission.\n- minlength / maxlength: enforces text length.\n- pattern: checks values against regular expressions.\n- Always pair every <input> with a <label for=\"...\"> for accessibility.', '<form class=\"card\">\n  <h2>Newsletter Signup</h2>\n  <label for=\"email\">Email Address</label>\n  <input id=\"email\" type=\"email\" required placeholder=\"student@abeducation.com\" />\n  <button type=\"submit\">Subscribe</button>\n</form>', '.card { max-width: 340px; padding: 20px; border-radius: 14px; background: white; border: 1px solid #cbd5e1; display: grid; gap: 10px; font-family: sans-serif; }\ninput { padding: 10px; border: 1px solid #94a3b8; border-radius: 8px; }\nbutton { background: #2563eb; color: white; border: none; padding: 10px; border-radius: 8px; font-weight: bold; cursor: pointer; }', '', 2, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(8, 5, 'Mastering CSS Flexbox & CSS Grid Layouts', 'CSS Flexbox excels at 1-dimensional layouts (a single row or column), while CSS Grid excels at 2-dimensional layouts (rows and columns together).\n\nCore Flexbox Properties:\n- display: flex\n- justify-content: aligns items along the main axis (center, space-between, space-around)\n- align-items: aligns items along the cross axis\n- gap: adds consistent spacing between children\n\nCore Grid Properties:\n- display: grid\n- grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)) creates instant responsive card grids without media queries!', '<section class=\"grid\">\n  <div class=\"box\">Card 1</div>\n  <div class=\"box\">Card 2</div>\n  <div class=\"box\">Card 3</div>\n</section>', '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; padding: 20px; font-family: sans-serif; }\n.box { background: linear-gradient(135deg, #2563eb, #06b6d4); color: white; padding: 28px; border-radius: 14px; text-align: center; font-weight: bold; }', '', 1, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(9, 5, 'Responsive Media Queries, Units & Smooth Transitions', 'Responsive design ensures your website adapts gracefully across smartphones, tablets, and desktop monitors.\n\nMobile-First Approach:\nStart with clean single-column styles for small screens, then layer enhancements with @media (min-width: 768px) and @media (min-width: 1024px).\n\nModern Units:\n- rem: relative to root html font-size (accessible scaling).\n- % / vw / vh: fluid proportions.\n- transition: transform 0.25s ease creates crisp micro-interactions on buttons and cards.', '<button class=\"cta-btn\">Hover Over Me</button>', '.cta-btn { background: linear-gradient(135deg, #2563eb, #0284c7); color: white; border: none; padding: 14px 26px; border-radius: 12px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: transform 0.25s ease, box-shadow 0.25s ease; }\n.cta-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(37, 99, 235, 0.35); }', '', 2, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(10, 6, 'Arrow Functions, Destructuring & Spread Operator', 'ES6+ syntax makes JavaScript concise, predictable, and expressive.\n\nKey Features:\n1. const & let: Block-scoped variables (prefer const by default).\n2. Arrow Functions: const add = (a, b) => a + b;\n3. Destructuring: Extract properties cleanly -> const { name, role } = user;\n4. Spread Operator (...): Immutably clone or merge arrays and objects -> const updated = { ...user, active: true };\n\nRun the starter code to inspect the output in the live console!', '<h2>ES6+ Playground</h2>\n<p>Check the console output below.</p>', 'body { font-family: sans-serif; padding: 16px; }', 'const student = { name: \"Abeje\", track: \"Full-Stack\", score: 95 };\nconst { name, track } = student;\nconst greet = (n, t) => `Welcome ${n} to ${t}!`;\nconsole.log(greet(name, track));', 1, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(11, 6, 'Mastering map(), filter() and reduce()', 'Higher-order array methods let you transform data without mutating the original array:\n\n- map(): transforms every element into a new array of the same length.\n- filter(): keeps only elements that pass a boolean condition.\n- reduce(): combines all elements into a single accumulated result (sum, object, average).\n\nThese three methods form the backbone of React rendering and data processing.', '<h2>Array Methods Demo</h2>\n<div id=\"out\"></div>', 'body { font-family: sans-serif; padding: 16px; }', 'const scores = [55, 82, 91, 64, 88];\nconst passed = scores.filter((s) => s >= 70);\nconst avg = passed.reduce((sum, s) => sum + s, 0) / passed.length;\nconsole.log(\"Passed scores:\", passed.join(\", \"));\nconsole.log(\"Average:\", avg.toFixed(1));', 2, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(12, 7, 'Promises, async/await & Error Handling', 'JavaScript runs on a single thread using an Event Loop. Long-running tasks like network requests and timers execute asynchronously so the UI never freezes.\n\nA Promise has three states: pending, fulfilled, or rejected.\nWith async/await, asynchronous code reads like synchronous code while staying non-blocking:\n\nasync function loadData() {\n  try {\n    const data = await fetchUser();\n    console.log(data);\n  } catch (err) {\n    console.error(err.message);\n  }\n}', '<h2>Async/Await Demo</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const fakeApi = () => new Promise((resolve) => setTimeout(() => resolve(\"Course data loaded!\"), 400));\nasync function run() {\n  console.log(\"Fetching...\");\n  const result = await fakeApi();\n  console.log(result);\n}\nrun();', 1, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(13, 7, 'Working with JSON & Fetch API', 'Web applications exchange data with backend servers using JSON (JavaScript Object Notation).\n\n- JSON.stringify(obj): converts a JavaScript object into a JSON string.\n- JSON.parse(str): parses a JSON string back into a JavaScript object.\n- fetch(url): sends HTTP GET/POST/PUT/DELETE requests and returns a Promise resolving to a Response object.\n\nAlways check if (!response.ok) before calling await response.json().', '<h2>JSON Serialization</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const course = { id: 2, title: \"JavaScript Basics\", published: true };\nconst jsonStr = JSON.stringify(course);\nconsole.log(\"JSON:\", jsonStr);\nconst parsed = JSON.parse(jsonStr);\nconsole.log(\"Parsed Title:\", parsed.title);', 2, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(14, 8, 'AI vs Machine Learning vs Deep Learning', 'Artificial Intelligence (AI) is the broad discipline of creating systems capable of performing tasks that typically require human intelligence.\n\nThe Three Concentric Layers:\n1. Artificial Intelligence: Rule-based systems, search algorithms, and learning agents.\n2. Machine Learning (ML): Algorithms that learn statistical patterns directly from data instead of explicit if/else rules.\n3. Deep Learning (DL): Multi-layer Artificial Neural Networks inspired by the human brain, powering computer vision, speech recognition, and Large Language Models (LLMs).\n\nCore ML Paradigms:\n- Supervised Learning: Learns from labeled input-output pairs (x -> y).\n- Unsupervised Learning: Discovers hidden structure in unlabeled data.\n- Reinforcement Learning: Learns optimal actions through trial, error, and reward signals.', '<h2>ML Pipeline Simulator</h2>\n<p>Check the console to see a simple linear model prediction.</p>', 'body { font-family: sans-serif; padding: 16px; }', '// Simple Linear Model: y = w * x + b\nconst weight = 2.5;\nconst bias = 10;\nconst predict = (studyHours) => weight * studyHours + bias;\nconsole.log(\"Predicted Score (6 hrs):\", predict(6));\nconsole.log(\"Predicted Score (10 hrs):\", predict(10));', 1, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(15, 8, 'Data Preprocessing, Feature Scaling & Train/Test Split', 'High-quality data beats complex algorithms every time (\"Garbage In, Garbage Out\").\n\nEssential Preprocessing Steps:\n1. Handling Missing Values: Impute numeric gaps with mean/median or drop corrupted rows.\n2. Encoding Categoricals: Convert labels like \"Red\", \"Blue\" into numeric vectors using One-Hot Encoding.\n3. Feature Scaling:\n   - Min-Max Normalization: scales features to [0, 1].\n   - Standardization (Z-score): centers data to mean = 0, std = 1.\n4. Train / Validation / Test Split (commonly 70% / 15% / 15%): Never evaluate your model on the exact data it memorized during training to avoid data leakage.', '<h2>Min-Max Feature Normalization</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const salaries = [20000, 50000, 80000, 100000];\nconst min = Math.min(...salaries);\nconst max = Math.max(...salaries);\nconst normalized = salaries.map((v) => Number(((v - min) / (max - min)).toFixed(2)));\nconsole.log(\"Normalized [0..1]:\", normalized.join(\", \"));', 2, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(16, 9, 'Supervised Learning: Regression & Classification', 'Supervised learning solves two primary task types:\n\n1. Regression (Continuous numeric output):\n   - Examples: Predicting house prices, temperature, or sales revenue.\n   - Common Models: Linear Regression, Ridge/Lasso, Random Forest Regressor.\n   - Cost Function: Mean Squared Error (MSE).\n\n2. Classification (Discrete category output):\n   - Examples: Spam detection (Spam vs Not Spam), medical diagnosis, image recognition.\n   - Common Models: Logistic Regression, Support Vector Machines (SVM), Decision Trees, Random Forests.\n   - Output probabilities via the Sigmoid (binary) or Softmax (multi-class) function.', '<h2>Sigmoid Activation Function</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const sigmoid = (z) => 1 / (1 + Math.exp(-z));\n[-2, 0, 2, 5].forEach((z) => {\n  console.log(`z=${z} -> probability=${sigmoid(z).toFixed(4)}`);\n});', 1, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(17, 9, 'Unsupervised Learning: K-Means Clustering & PCA', 'When datasets lack ground-truth labels, Unsupervised Learning uncovers natural patterns.\n\n1. K-Means Clustering:\n   - Groups similar records into K clusters based on Euclidean distance to cluster centroids.\n   - Steps: Initialize K centroids -> Assign points to nearest centroid -> Recalculate centroids -> Repeat until convergence.\n   - Real-world use: Customer segmentation, anomaly detection.\n\n2. Principal Component Analysis (PCA):\n   - Reduces high-dimensional datasets (e.g., 100 columns) down to the most informative components while preserving maximum variance.', '<h2>Euclidean Distance Calculator</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const distance = (p1, p2) => Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);\nconsole.log(\"Distance A->B:\", distance([1, 2], [4, 6]).toFixed(2));', 2, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(18, 10, 'Neural Networks, ReLU & Gradient Descent', 'An Artificial Neural Network (ANN) consists of an Input Layer, one or more Hidden Layers, and an Output Layer.\n\nHow a Neuron Works:\n1. Computes a weighted sum: z = w1*x1 + w2*x2 + ... + b\n2. Applies a non-linear Activation Function (most commonly ReLU: max(0, z)) so the network can learn complex non-linear patterns.\n\nTraining Loop:\n- Forward Pass: Generate predictions.\n- Loss Calculation: Measure prediction error.\n- Backpropagation + Gradient Descent: Adjust weights step-by-step opposite the gradient using a Learning Rate (alpha) to minimize loss.', '<h2>Single Perceptron & ReLU</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const relu = (z) => Math.max(0, z);\nconst inputs = [1.5, -0.5];\nconst weights = [0.8, 1.2];\nconst bias = 0.2;\nconst z = inputs[0] * weights[0] + inputs[1] * weights[1] + bias;\nconsole.log(\"Weighted sum z:\", z.toFixed(2));\nconsole.log(\"ReLU output:\", relu(z).toFixed(2));', 1, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(19, 10, 'Overfitting, Regularization & Evaluation Metrics', 'A great ML model generalizes well to unseen data rather than memorizing training examples.\n\nBias-Variance Tradeoff:\n- Underfitting (High Bias): Model is too simple to capture patterns.\n- Overfitting (High Variance): Model memorizes training noise and fails on test data. Fix with more data, Dropout, L1/L2 Regularization, or Early Stopping.\n\nKey Classification Metrics:\n- Accuracy = (TP + TN) / Total (can mislead on imbalanced datasets!)\n- Precision = TP / (TP + FP)\n- Recall = TP / (TP + FN)\n- F1-Score = Harmonic mean of Precision and Recall.', '<h2>Model Accuracy Calculator</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const tp = 45, tn = 40, fp = 5, fn = 10;\nconst accuracy = ((tp + tn) / (tp + tn + fp + fn)) * 100;\nconst precision = tp / (tp + fp);\nconst recall = tp / (tp + fn);\nconsole.log(`Accuracy: ${accuracy}% | Precision: ${precision.toFixed(2)} | Recall: ${recall.toFixed(2)}`);', 2, '2026-11-29 22:27:18', '2026-11-29 22:27:18'),
(20, 11, 'Native vs Cross-Platform Development & React Native', 'Mobile apps can be built using three main strategies:\n\n1. Native Development: Kotlin/Java for Android and Swift for iOS. Maximum platform control, but requires maintaining two separate codebases.\n2. Cross-Platform Frameworks: React Native (JavaScript/TypeScript) and Flutter (Dart). Share 85%-95% of your code across Android and iOS while rendering native UI primitives.\n3. Progressive Web Apps (PWA): Web apps enhanced with Service Workers and Web App Manifests.\n\nReact Native Core Primitives:\n- <View> replaces <div>\n- <Text> replaces <p>/<span> (all text must live inside <Text>)\n- <Pressable> / <TouchableOpacity> handles touch gestures\n- <FlatList> efficiently virtualizes long scrolling lists.', '<div class=\"phone\">\n  <div class=\"status-bar\">9:41 AM • 5G</div>\n  <div class=\"screen\">\n    <h2>AB Mobile App</h2>\n    <p>Cross-platform Android & iOS ready.</p>\n    <button class=\"app-btn\">Get Started</button>\n  </div>\n</div>', '.phone { width: 260px; border: 8px solid #0f172a; border-radius: 32px; overflow: hidden; font-family: sans-serif; box-shadow: 0 12px 30px rgba(0,0,0,0.2); }\n.status-bar { background: #0f172a; color: #94a3b8; font-size: 11px; padding: 6px 14px; text-align: center; }\n.screen { padding: 24px 18px; background: linear-gradient(180deg, #eff6ff, #ffffff); text-align: center; }\n.app-btn { margin-top: 12px; width: 100%; background: #2563eb; color: white; border: none; padding: 12px; border-radius: 14px; font-weight: bold; cursor: pointer; }', '', 1, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(21, 11, 'Mobile Flexbox Layouts, Safe Areas & Touch Ergonomics', 'Unlike CSS on the web where flex-direction defaults to row, React Native defaults flexDirection to column (vertical stacking) because phone screens are portrait-oriented!\n\nMobile UX Best Practices:\n1. Safe Area Handling: Wrap screens in <SafeAreaView> so headers and buttons never hide behind camera notches or gesture bars.\n2. Touch Targets: Keep clickable buttons at least 44x44 dp/pt so fingers tap accurately.\n3. Virtualized Lists: Always prefer <FlatList> over <ScrollView> for large data lists to keep memory usage low and scrolling at 60fps.', '<div class=\"mobile-card\">\n  <span class=\"badge\">60 FPS</span>\n  <h3>Touch-Friendly Card</h3>\n  <p>Minimum 44px button height improves mobile ergonomics.</p>\n</div>', '.mobile-card { max-width: 300px; padding: 18px; border-radius: 16px; background: #0f172a; color: white; font-family: sans-serif; }\n.badge { background: #f59e0b; color: #0f172a; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 99px; }', '', 2, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(22, 12, 'Stack, Bottom Tab & Drawer Navigation Patterns', 'Mobile apps rely on predictable navigation hierarchies using React Navigation:\n\n1. Stack Navigator: Pushes new screens onto a stack (e.g., Course List -> Course Detail -> Lesson) with automatic Back button support.\n2. Bottom Tab Navigator: Keeps 3 to 5 primary destinations within thumb reach (Home, Courses, Progress, Profile).\n3. Drawer Navigator: Slides from the left edge for secondary tools and settings.\n\nPassing Parameters:\nnavigation.navigate(\"CourseDetail\", { courseId: 4 });', '<div class=\"tab-bar\">\n  <button class=\"tab active\" onclick=\"selectTab(this, \'Home\')\">Home</button>\n  <button class=\"tab\" onclick=\"selectTab(this, \'Courses\')\">Courses</button>\n  <button class=\"tab\" onclick=\"selectTab(this, \'Profile\')\">Profile</button>\n</div>\n<p id=\"tab-status\">Active Tab: Home</p>', '.tab-bar { display: flex; gap: 8px; background: #0f172a; padding: 8px; border-radius: 16px; max-width: 300px; }\n.tab { flex: 1; padding: 10px; border: none; border-radius: 10px; background: transparent; color: #94a3b8; font-weight: 600; cursor: pointer; }\n.tab.active { background: #2563eb; color: white; }', 'window.selectTab = function(btn, name) {\n  document.querySelectorAll(\".tab\").forEach((b) => b.classList.remove(\"active\"));\n  btn.classList.add(\"active\");\n  document.getElementById(\"tab-status\").textContent = \"Active Tab: \" + name;\n  console.log(\"Switched to:\", name);\n};', 1, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(23, 12, 'AsyncStorage, Secure Tokens & Offline Resilience', 'Mobile users frequently switch between Wi-Fi, 4G, and offline zones.\n\nLocal Storage Choices:\n- AsyncStorage: Asynchronous key-value storage for non-sensitive preferences (theme, cached lists).\n- Expo SecureStore / Keychain: Hardware-encrypted storage for JWT access tokens and sensitive credentials.\n\nOffline-First Checklist:\n- Always show loading skeletons and friendly retry buttons.\n- Cache last-fetched API data locally so screens never appear blank when offline.', '<h3>Offline Storage Simulation</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const mockStore = new Map();\nmockStore.set(\"theme\", \"dark\");\nmockStore.set(\"lastCourse\", \"Mobile App Dev\");\nconsole.log(\"Saved theme:\", mockStore.get(\"theme\"));\nconsole.log(\"Resume course:\", mockStore.get(\"lastCourse\"));', 2, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(24, 13, 'Consuming REST APIs & Handling Device Permissions', 'Mobile apps connect to the same Node.js/Express REST APIs as web applications using Axios or Fetch.\n\nDevice Permissions Best Practice:\nRequest sensitive permissions (Camera, Location, Notifications) only at the moment the user triggers a feature — never bombard the user with 5 permission popups on first launch.\n\nAlways handle the \"permission denied\" path gracefully by explaining why the feature needs access and providing a link to App Settings.', '<h3>API Payload Formatter</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const deviceInfo = { platform: \"Android\", osVersion: \"15\", appVersion: \"1.0.0\" };\nconsole.log(\"Sending headers:\", JSON.stringify(deviceInfo));', 1, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(25, 13, 'Building & Publishing to Google Play & Apple App Store', 'Before shipping a mobile app to millions of users, follow the production release pipeline:\n\n1. Optimize Bundle & Assets: Compress PNG/JPG assets and remove console logs.\n2. Configure App Identity: Unique Bundle ID (e.g., com.abeducation.mobile), app icons, and splash screen.\n3. Android Build: Generate a signed Android App Bundle (.aab) via EAS Build or Gradle for Google Play Console.\n4. iOS Build: Archive a signed .ipa with Apple Developer certificates and submit through TestFlight -> App Store Connect.', '<h3>Release Checklist</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const release = { androidFormat: \"AAB\", iosFormat: \"IPA\", status: \"Ready for Review\" };\nconsole.log(`${release.androidFormat} & ${release.iosFormat}: ${release.status}`);', 2, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(26, 14, 'JSX, Virtual DOM & Functional Components', 'React lets you build UIs out of isolated, reusable pieces called Components.\n\nKey Concepts:\n1. Declarative UI: You describe what the UI should look like for a given state, and React efficiently updates the real DOM through reconciliation.\n2. JSX Rules:\n   - Component names must start with a Capital letter (e.g., <CourseCard />).\n   - Use className instead of class, and htmlFor instead of for.\n   - Return a single parent wrapper (or Fragment <>...</>).\n   - Embed JavaScript expressions inside curly braces { expression }.', '<div id=\"root\"></div>', '.card { padding: 20px; border-radius: 14px; background: linear-gradient(135deg, #1d4ed8, #0891b2); color: white; font-family: sans-serif; }', '// Declarative component pattern\nfunction CourseCard({ title, lessons }) {\n  return `<div class=\"card\"><h2>${title}</h2><p>${lessons} Interactive Lessons</p></div>`;\n}\ndocument.getElementById(\"root\").innerHTML = CourseCard({ title: \"React 19 Mastery\", lessons: 6 });', 1, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(27, 14, 'Props, Lists, Keys & Conditional Rendering', 'Data flows downward in React from parent components to child components through read-only Props.\n\nRendering Lists:\nUse array.map() to turn arrays into JSX elements, and ALWAYS assign a stable, unique key prop (such as item.id — avoid array indexes when items can be reordered or deleted).\n\nConditional Rendering:\n- Ternary operator: {isLoggedIn ? <Dashboard /> : <Login />}\n- Logical AND: {error && <Alert message={error} />}', '<ul id=\"course-list\"></ul>', 'li { font-family: sans-serif; padding: 8px 12px; margin: 6px 0; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 6px; list-style: none; }', 'const topics = [\n  { id: 1, name: \"JSX & Props\" },\n  { id: 2, name: \"useState & Events\" },\n  { id: 3, name: \"React Router\" }\n];\ndocument.getElementById(\"course-list\").innerHTML = topics\n  .map((t) => `<li>#${t.id} — ${t.name}</li>`)\n  .join(\"\");', 2, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(28, 15, 'useState, Immutability & Controlled Forms', 'useState gives functional components memory across renders:\nconst [count, setCount] = useState(0);\n\nGolden Rules of State:\n1. Never mutate state directly (e.g., items.push(x) will NOT trigger a re-render). Instead create a new copy: setItems([...items, x]).\n2. When updating state based on the previous value, use the functional updater: setCount((prev) => prev + 1).\n3. Controlled Inputs bind value={text} and onChange={(e) => setText(e.target.value)} so React is the single source of truth.', '<div class=\"counter-box\">\n  <h2>Count: <span id=\"val\">0</span></h2>\n  <button id=\"inc\">+ Increment</button>\n</div>', '.counter-box { font-family: sans-serif; padding: 20px; border: 1px solid #cbd5e1; border-radius: 14px; display: inline-block; }\nbutton { background: #2563eb; color: white; border: none; padding: 10px 18px; border-radius: 10px; font-weight: bold; cursor: pointer; }', 'let count = 0;\ndocument.getElementById(\"inc\").addEventListener(\"click\", () => {\n  count = count + 1;\n  document.getElementById(\"val\").textContent = count;\n  console.log(\"New state:\", count);\n});', 1, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(29, 15, 'useEffect, Data Fetching & Custom Hooks', 'useEffect synchronizes a component with external systems such as REST APIs, timers, or browser events.\n\nDependency Array Behavior:\n- [] (empty array): runs once after initial mount.\n- [courseId]: runs on mount and whenever courseId changes.\n- Return a cleanup function (() => clearInterval(timer)) to prevent memory leaks and stale state updates.\n\nCustom Hooks:\nExtract reusable stateful logic into functions starting with \"use\" (e.g., useAuth(), useTheme(), useDebounce()).', '<h3>Effect Lifecycle Console</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'console.log(\"1. Component Mounted\");\nconst timer = setTimeout(() => console.log(\"2. API Data Loaded\"), 300);\nconsole.log(\"Cleanup registered for timer:\", timer);', 2, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(30, 16, 'React Router & Role-Based Protected Routes', 'Single-Page Applications (SPAs) switch views instantaneously without full browser reloads using React Router.\n\nCore Building Blocks:\n- <BrowserRouter>, <Routes>, <Route path=\"/courses/:id\" element={<CourseDetail />} />\n- <Link to=\"/courses\"> navigates cleanly without refreshing the page.\n- useParams() reads dynamic URL parameters like :id.\n- ProtectedRoute checks AuthContext (user and role) and redirects unauthorized visitors via <Navigate to=\"/login\" replace />.', '<h3>Route Matcher Demo</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const routes = { \"/\": \"Home\", \"/courses\": \"Course Catalog\", \"/dashboard/student\": \"Student Workspace\" };\nconst currentPath = \"/courses\";\nconsole.log(\"Matched View:\", routes[currentPath] || \"404 Fallback\");', 1, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(31, 16, 'Context API, Theme Switching & Vite Optimization', 'Passing props through 5+ nested components (\"prop drilling\") becomes messy fast. React Context lets any component read global data like Auth user or Light/Dark theme directly.\n\nPattern:\n1. Create Context with createContext(null).\n2. Wrap your app in <ThemeProvider> / <AuthProvider>.\n3. Consume values cleanly via a custom hook like useTheme().\n\nWhen deploying with Vite, run npm run lint and npm run build to verify zero errors and generate minified production assets.', '<h3>Global Context Pattern</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const appContext = { theme: \"dark\", user: { name: \"Student\", role: \"student\" } };\nconsole.log(\"Active Theme:\", appContext.theme);\nconsole.log(\"Authenticated Role:\", appContext.user.role);', 2, '2026-11-29 22:27:19', '2026-11-29 22:27:19'),
(32, 17, 'Semantic HTML5 Structure & SEO Best Practices', 'Semantic HTML uses meaningful tags such as <header>, <nav>, <main>, <article>, <section>, and <footer> instead of generic <div> containers.\n\nWhy Semantic HTML Matters:\n1. Accessibility: Screen readers jump directly to landmarks like <nav> and <main>.\n2. SEO: Search engines understand page hierarchy and primary topics more accurately.\n3. Maintainability: Teams can read and style layouts with far less confusion.\n\nBest Practice:\nUse only one <h1> per page for the main title, keep heading levels sequential (h1 -> h2 -> h3), and always provide meaningful alt text for images.', '<header class=\"site-header\">\n  <h1>AB Web Academy</h1>\n  <nav>\n    <a href=\"#lessons\">Lessons</a>\n    <a href=\"#projects\">Projects</a>\n  </nav>\n</header>\n<main>\n  <article>\n    <h2>Why Semantic Tags Matter</h2>\n    <p>Clean markup improves accessibility and search rankings.</p>\n  </article>\n</main>', 'body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; }\n.site-header { display: flex; justify-content: space-between; align-items: center; background: #1d4ed8; color: white; padding: 14px 20px; border-radius: 12px; }\nnav a { color: #fde047; margin-left: 14px; text-decoration: none; font-weight: 600; }\narticle { background: white; padding: 20px; border-radius: 12px; margin-top: 16px; border: 1px solid #e2e8f0; }', '', 1, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(33, 17, 'HTML5 Forms, Input Types & Native Validation', 'Modern HTML5 forms reduce boilerplate JavaScript by providing built-in input types and validation attributes.\n\nKey Input Types:\n- type=\"email\": validates email format and shows an email keyboard on mobile.\n- type=\"number\", type=\"date\", type=\"url\", type=\"password\".\n\nEssential Validation Attributes:\n- required: prevents empty submission.\n- minlength / maxlength: enforces text length.\n- pattern: checks values against regular expressions.\n- Always pair every <input> with a <label for=\"...\"> for accessibility.', '<form class=\"card\">\n  <h2>Newsletter Signup</h2>\n  <label for=\"email\">Email Address</label>\n  <input id=\"email\" type=\"email\" required placeholder=\"student@abeducation.com\" />\n  <button type=\"submit\">Subscribe</button>\n</form>', '.card { max-width: 340px; padding: 20px; border-radius: 14px; background: white; border: 1px solid #cbd5e1; display: grid; gap: 10px; font-family: sans-serif; }\ninput { padding: 10px; border: 1px solid #94a3b8; border-radius: 8px; }\nbutton { background: #2563eb; color: white; border: none; padding: 10px; border-radius: 8px; font-weight: bold; cursor: pointer; }', '', 2, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(34, 18, 'Mastering CSS Flexbox & CSS Grid Layouts', 'CSS Flexbox excels at 1-dimensional layouts (a single row or column), while CSS Grid excels at 2-dimensional layouts (rows and columns together).\n\nCore Flexbox Properties:\n- display: flex\n- justify-content: aligns items along the main axis (center, space-between, space-around)\n- align-items: aligns items along the cross axis\n- gap: adds consistent spacing between children\n\nCore Grid Properties:\n- display: grid\n- grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)) creates instant responsive card grids without media queries!', '<section class=\"grid\">\n  <div class=\"box\">Card 1</div>\n  <div class=\"box\">Card 2</div>\n  <div class=\"box\">Card 3</div>\n</section>', '.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; padding: 20px; font-family: sans-serif; }\n.box { background: linear-gradient(135deg, #2563eb, #06b6d4); color: white; padding: 28px; border-radius: 14px; text-align: center; font-weight: bold; }', '', 1, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(35, 18, 'Responsive Media Queries, Units & Smooth Transitions', 'Responsive design ensures your website adapts gracefully across smartphones, tablets, and desktop monitors.\n\nMobile-First Approach:\nStart with clean single-column styles for small screens, then layer enhancements with @media (min-width: 768px) and @media (min-width: 1024px).\n\nModern Units:\n- rem: relative to root html font-size (accessible scaling).\n- % / vw / vh: fluid proportions.\n- transition: transform 0.25s ease creates crisp micro-interactions on buttons and cards.', '<button class=\"cta-btn\">Hover Over Me</button>', '.cta-btn { background: linear-gradient(135deg, #2563eb, #0284c7); color: white; border: none; padding: 14px 26px; border-radius: 12px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: transform 0.25s ease, box-shadow 0.25s ease; }\n.cta-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(37, 99, 235, 0.35); }', '', 2, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(36, 19, 'Arrow Functions, Destructuring & Spread Operator', 'ES6+ syntax makes JavaScript concise, predictable, and expressive.\n\nKey Features:\n1. const & let: Block-scoped variables (prefer const by default).\n2. Arrow Functions: const add = (a, b) => a + b;\n3. Destructuring: Extract properties cleanly -> const { name, role } = user;\n4. Spread Operator (...): Immutably clone or merge arrays and objects -> const updated = { ...user, active: true };\n\nRun the starter code to inspect the output in the live console!', '<h2>ES6+ Playground</h2>\n<p>Check the console output below.</p>', 'body { font-family: sans-serif; padding: 16px; }', 'const student = { name: \"Abeje\", track: \"Full-Stack\", score: 95 };\nconst { name, track } = student;\nconst greet = (n, t) => `Welcome ${n} to ${t}!`;\nconsole.log(greet(name, track));', 1, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(37, 19, 'Mastering map(), filter() and reduce()', 'Higher-order array methods let you transform data without mutating the original array:\n\n- map(): transforms every element into a new array of the same length.\n- filter(): keeps only elements that pass a boolean condition.\n- reduce(): combines all elements into a single accumulated result (sum, object, average).\n\nThese three methods form the backbone of React rendering and data processing.', '<h2>Array Methods Demo</h2>\n<div id=\"out\"></div>', 'body { font-family: sans-serif; padding: 16px; }', 'const scores = [55, 82, 91, 64, 88];\nconst passed = scores.filter((s) => s >= 70);\nconst avg = passed.reduce((sum, s) => sum + s, 0) / passed.length;\nconsole.log(\"Passed scores:\", passed.join(\", \"));\nconsole.log(\"Average:\", avg.toFixed(1));', 2, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(38, 20, 'Promises, async/await & Error Handling', 'JavaScript runs on a single thread using an Event Loop. Long-running tasks like network requests and timers execute asynchronously so the UI never freezes.\n\nA Promise has three states: pending, fulfilled, or rejected.\nWith async/await, asynchronous code reads like synchronous code while staying non-blocking:\n\nasync function loadData() {\n  try {\n    const data = await fetchUser();\n    console.log(data);\n  } catch (err) {\n    console.error(err.message);\n  }\n}', '<h2>Async/Await Demo</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const fakeApi = () => new Promise((resolve) => setTimeout(() => resolve(\"Course data loaded!\"), 400));\nasync function run() {\n  console.log(\"Fetching...\");\n  const result = await fakeApi();\n  console.log(result);\n}\nrun();', 1, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(39, 20, 'Working with JSON & Fetch API', 'Web applications exchange data with backend servers using JSON (JavaScript Object Notation).\n\n- JSON.stringify(obj): converts a JavaScript object into a JSON string.\n- JSON.parse(str): parses a JSON string back into a JavaScript object.\n- fetch(url): sends HTTP GET/POST/PUT/DELETE requests and returns a Promise resolving to a Response object.\n\nAlways check if (!response.ok) before calling await response.json().', '<h2>JSON Serialization</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const course = { id: 2, title: \"JavaScript Basics\", published: true };\nconst jsonStr = JSON.stringify(course);\nconsole.log(\"JSON:\", jsonStr);\nconst parsed = JSON.parse(jsonStr);\nconsole.log(\"Parsed Title:\", parsed.title);', 2, '2026-11-29 22:28:07', '2026-11-29 22:28:07'),
(40, 21, 'AI vs Machine Learning vs Deep Learning', 'Artificial Intelligence (AI) is the broad discipline of creating systems capable of performing tasks that typically require human intelligence.\n\nThe Three Concentric Layers:\n1. Artificial Intelligence: Rule-based systems, search algorithms, and learning agents.\n2. Machine Learning (ML): Algorithms that learn statistical patterns directly from data instead of explicit if/else rules.\n3. Deep Learning (DL): Multi-layer Artificial Neural Networks inspired by the human brain, powering computer vision, speech recognition, and Large Language Models (LLMs).\n\nCore ML Paradigms:\n- Supervised Learning: Learns from labeled input-output pairs (x -> y).\n- Unsupervised Learning: Discovers hidden structure in unlabeled data.\n- Reinforcement Learning: Learns optimal actions through trial, error, and reward signals.', '<h2>ML Pipeline Simulator</h2>\n<p>Check the console to see a simple linear model prediction.</p>', 'body { font-family: sans-serif; padding: 16px; }', '// Simple Linear Model: y = w * x + b\nconst weight = 2.5;\nconst bias = 10;\nconst predict = (studyHours) => weight * studyHours + bias;\nconsole.log(\"Predicted Score (6 hrs):\", predict(6));\nconsole.log(\"Predicted Score (10 hrs):\", predict(10));', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(41, 21, 'Data Preprocessing, Feature Scaling & Train/Test Split', 'High-quality data beats complex algorithms every time (\"Garbage In, Garbage Out\").\n\nEssential Preprocessing Steps:\n1. Handling Missing Values: Impute numeric gaps with mean/median or drop corrupted rows.\n2. Encoding Categoricals: Convert labels like \"Red\", \"Blue\" into numeric vectors using One-Hot Encoding.\n3. Feature Scaling:\n   - Min-Max Normalization: scales features to [0, 1].\n   - Standardization (Z-score): centers data to mean = 0, std = 1.\n4. Train / Validation / Test Split (commonly 70% / 15% / 15%): Never evaluate your model on the exact data it memorized during training to avoid data leakage.', '<h2>Min-Max Feature Normalization</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const salaries = [20000, 50000, 80000, 100000];\nconst min = Math.min(...salaries);\nconst max = Math.max(...salaries);\nconst normalized = salaries.map((v) => Number(((v - min) / (max - min)).toFixed(2)));\nconsole.log(\"Normalized [0..1]:\", normalized.join(\", \"));', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(42, 22, 'Supervised Learning: Regression & Classification', 'Supervised learning solves two primary task types:\n\n1. Regression (Continuous numeric output):\n   - Examples: Predicting house prices, temperature, or sales revenue.\n   - Common Models: Linear Regression, Ridge/Lasso, Random Forest Regressor.\n   - Cost Function: Mean Squared Error (MSE).\n\n2. Classification (Discrete category output):\n   - Examples: Spam detection (Spam vs Not Spam), medical diagnosis, image recognition.\n   - Common Models: Logistic Regression, Support Vector Machines (SVM), Decision Trees, Random Forests.\n   - Output probabilities via the Sigmoid (binary) or Softmax (multi-class) function.', '<h2>Sigmoid Activation Function</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const sigmoid = (z) => 1 / (1 + Math.exp(-z));\n[-2, 0, 2, 5].forEach((z) => {\n  console.log(`z=${z} -> probability=${sigmoid(z).toFixed(4)}`);\n});', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(43, 22, 'Unsupervised Learning: K-Means Clustering & PCA', 'When datasets lack ground-truth labels, Unsupervised Learning uncovers natural patterns.\n\n1. K-Means Clustering:\n   - Groups similar records into K clusters based on Euclidean distance to cluster centroids.\n   - Steps: Initialize K centroids -> Assign points to nearest centroid -> Recalculate centroids -> Repeat until convergence.\n   - Real-world use: Customer segmentation, anomaly detection.\n\n2. Principal Component Analysis (PCA):\n   - Reduces high-dimensional datasets (e.g., 100 columns) down to the most informative components while preserving maximum variance.', '<h2>Euclidean Distance Calculator</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const distance = (p1, p2) => Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);\nconsole.log(\"Distance A->B:\", distance([1, 2], [4, 6]).toFixed(2));', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(44, 23, 'Neural Networks, ReLU & Gradient Descent', 'An Artificial Neural Network (ANN) consists of an Input Layer, one or more Hidden Layers, and an Output Layer.\n\nHow a Neuron Works:\n1. Computes a weighted sum: z = w1*x1 + w2*x2 + ... + b\n2. Applies a non-linear Activation Function (most commonly ReLU: max(0, z)) so the network can learn complex non-linear patterns.\n\nTraining Loop:\n- Forward Pass: Generate predictions.\n- Loss Calculation: Measure prediction error.\n- Backpropagation + Gradient Descent: Adjust weights step-by-step opposite the gradient using a Learning Rate (alpha) to minimize loss.', '<h2>Single Perceptron & ReLU</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const relu = (z) => Math.max(0, z);\nconst inputs = [1.5, -0.5];\nconst weights = [0.8, 1.2];\nconst bias = 0.2;\nconst z = inputs[0] * weights[0] + inputs[1] * weights[1] + bias;\nconsole.log(\"Weighted sum z:\", z.toFixed(2));\nconsole.log(\"ReLU output:\", relu(z).toFixed(2));', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(45, 23, 'Overfitting, Regularization & Evaluation Metrics', 'A great ML model generalizes well to unseen data rather than memorizing training examples.\n\nBias-Variance Tradeoff:\n- Underfitting (High Bias): Model is too simple to capture patterns.\n- Overfitting (High Variance): Model memorizes training noise and fails on test data. Fix with more data, Dropout, L1/L2 Regularization, or Early Stopping.\n\nKey Classification Metrics:\n- Accuracy = (TP + TN) / Total (can mislead on imbalanced datasets!)\n- Precision = TP / (TP + FP)\n- Recall = TP / (TP + FN)\n- F1-Score = Harmonic mean of Precision and Recall.', '<h2>Model Accuracy Calculator</h2>', 'body { font-family: sans-serif; padding: 16px; }', 'const tp = 45, tn = 40, fp = 5, fn = 10;\nconst accuracy = ((tp + tn) / (tp + tn + fp + fn)) * 100;\nconst precision = tp / (tp + fp);\nconst recall = tp / (tp + fn);\nconsole.log(`Accuracy: ${accuracy}% | Precision: ${precision.toFixed(2)} | Recall: ${recall.toFixed(2)}`);', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(46, 24, 'Native vs Cross-Platform Development & React Native', 'Mobile apps can be built using three main strategies:\n\n1. Native Development: Kotlin/Java for Android and Swift for iOS. Maximum platform control, but requires maintaining two separate codebases.\n2. Cross-Platform Frameworks: React Native (JavaScript/TypeScript) and Flutter (Dart). Share 85%-95% of your code across Android and iOS while rendering native UI primitives.\n3. Progressive Web Apps (PWA): Web apps enhanced with Service Workers and Web App Manifests.\n\nReact Native Core Primitives:\n- <View> replaces <div>\n- <Text> replaces <p>/<span> (all text must live inside <Text>)\n- <Pressable> / <TouchableOpacity> handles touch gestures\n- <FlatList> efficiently virtualizes long scrolling lists.', '<div class=\"phone\">\n  <div class=\"status-bar\">9:41 AM • 5G</div>\n  <div class=\"screen\">\n    <h2>AB Mobile App</h2>\n    <p>Cross-platform Android & iOS ready.</p>\n    <button class=\"app-btn\">Get Started</button>\n  </div>\n</div>', '.phone { width: 260px; border: 8px solid #0f172a; border-radius: 32px; overflow: hidden; font-family: sans-serif; box-shadow: 0 12px 30px rgba(0,0,0,0.2); }\n.status-bar { background: #0f172a; color: #94a3b8; font-size: 11px; padding: 6px 14px; text-align: center; }\n.screen { padding: 24px 18px; background: linear-gradient(180deg, #eff6ff, #ffffff); text-align: center; }\n.app-btn { margin-top: 12px; width: 100%; background: #2563eb; color: white; border: none; padding: 12px; border-radius: 14px; font-weight: bold; cursor: pointer; }', '', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(47, 24, 'Mobile Flexbox Layouts, Safe Areas & Touch Ergonomics', 'Unlike CSS on the web where flex-direction defaults to row, React Native defaults flexDirection to column (vertical stacking) because phone screens are portrait-oriented!\n\nMobile UX Best Practices:\n1. Safe Area Handling: Wrap screens in <SafeAreaView> so headers and buttons never hide behind camera notches or gesture bars.\n2. Touch Targets: Keep clickable buttons at least 44x44 dp/pt so fingers tap accurately.\n3. Virtualized Lists: Always prefer <FlatList> over <ScrollView> for large data lists to keep memory usage low and scrolling at 60fps.', '<div class=\"mobile-card\">\n  <span class=\"badge\">60 FPS</span>\n  <h3>Touch-Friendly Card</h3>\n  <p>Minimum 44px button height improves mobile ergonomics.</p>\n</div>', '.mobile-card { max-width: 300px; padding: 18px; border-radius: 16px; background: #0f172a; color: white; font-family: sans-serif; }\n.badge { background: #f59e0b; color: #0f172a; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 99px; }', '', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08');
INSERT INTO `lessons` (`id`, `module_id`, `title`, `content`, `starter_html`, `starter_css`, `starter_js`, `order_index`, `created_at`, `updated_at`) VALUES
(48, 25, 'Stack, Bottom Tab & Drawer Navigation Patterns', 'Mobile apps rely on predictable navigation hierarchies using React Navigation:\n\n1. Stack Navigator: Pushes new screens onto a stack (e.g., Course List -> Course Detail -> Lesson) with automatic Back button support.\n2. Bottom Tab Navigator: Keeps 3 to 5 primary destinations within thumb reach (Home, Courses, Progress, Profile).\n3. Drawer Navigator: Slides from the left edge for secondary tools and settings.\n\nPassing Parameters:\nnavigation.navigate(\"CourseDetail\", { courseId: 4 });', '<div class=\"tab-bar\">\n  <button class=\"tab active\" onclick=\"selectTab(this, \'Home\')\">Home</button>\n  <button class=\"tab\" onclick=\"selectTab(this, \'Courses\')\">Courses</button>\n  <button class=\"tab\" onclick=\"selectTab(this, \'Profile\')\">Profile</button>\n</div>\n<p id=\"tab-status\">Active Tab: Home</p>', '.tab-bar { display: flex; gap: 8px; background: #0f172a; padding: 8px; border-radius: 16px; max-width: 300px; }\n.tab { flex: 1; padding: 10px; border: none; border-radius: 10px; background: transparent; color: #94a3b8; font-weight: 600; cursor: pointer; }\n.tab.active { background: #2563eb; color: white; }', 'window.selectTab = function(btn, name) {\n  document.querySelectorAll(\".tab\").forEach((b) => b.classList.remove(\"active\"));\n  btn.classList.add(\"active\");\n  document.getElementById(\"tab-status\").textContent = \"Active Tab: \" + name;\n  console.log(\"Switched to:\", name);\n};', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(49, 25, 'AsyncStorage, Secure Tokens & Offline Resilience', 'Mobile users frequently switch between Wi-Fi, 4G, and offline zones.\n\nLocal Storage Choices:\n- AsyncStorage: Asynchronous key-value storage for non-sensitive preferences (theme, cached lists).\n- Expo SecureStore / Keychain: Hardware-encrypted storage for JWT access tokens and sensitive credentials.\n\nOffline-First Checklist:\n- Always show loading skeletons and friendly retry buttons.\n- Cache last-fetched API data locally so screens never appear blank when offline.', '<h3>Offline Storage Simulation</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const mockStore = new Map();\nmockStore.set(\"theme\", \"dark\");\nmockStore.set(\"lastCourse\", \"Mobile App Dev\");\nconsole.log(\"Saved theme:\", mockStore.get(\"theme\"));\nconsole.log(\"Resume course:\", mockStore.get(\"lastCourse\"));', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(50, 26, 'Consuming REST APIs & Handling Device Permissions', 'Mobile apps connect to the same Node.js/Express REST APIs as web applications using Axios or Fetch.\n\nDevice Permissions Best Practice:\nRequest sensitive permissions (Camera, Location, Notifications) only at the moment the user triggers a feature — never bombard the user with 5 permission popups on first launch.\n\nAlways handle the \"permission denied\" path gracefully by explaining why the feature needs access and providing a link to App Settings.', '<h3>API Payload Formatter</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const deviceInfo = { platform: \"Android\", osVersion: \"15\", appVersion: \"1.0.0\" };\nconsole.log(\"Sending headers:\", JSON.stringify(deviceInfo));', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(51, 26, 'Building & Publishing to Google Play & Apple App Store', 'Before shipping a mobile app to millions of users, follow the production release pipeline:\n\n1. Optimize Bundle & Assets: Compress PNG/JPG assets and remove console logs.\n2. Configure App Identity: Unique Bundle ID (e.g., com.abeducation.mobile), app icons, and splash screen.\n3. Android Build: Generate a signed Android App Bundle (.aab) via EAS Build or Gradle for Google Play Console.\n4. iOS Build: Archive a signed .ipa with Apple Developer certificates and submit through TestFlight -> App Store Connect.', '<h3>Release Checklist</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const release = { androidFormat: \"AAB\", iosFormat: \"IPA\", status: \"Ready for Review\" };\nconsole.log(`${release.androidFormat} & ${release.iosFormat}: ${release.status}`);', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(52, 27, 'JSX, Virtual DOM & Functional Components', 'React lets you build UIs out of isolated, reusable pieces called Components.\n\nKey Concepts:\n1. Declarative UI: You describe what the UI should look like for a given state, and React efficiently updates the real DOM through reconciliation.\n2. JSX Rules:\n   - Component names must start with a Capital letter (e.g., <CourseCard />).\n   - Use className instead of class, and htmlFor instead of for.\n   - Return a single parent wrapper (or Fragment <>...</>).\n   - Embed JavaScript expressions inside curly braces { expression }.', '<div id=\"root\"></div>', '.card { padding: 20px; border-radius: 14px; background: linear-gradient(135deg, #1d4ed8, #0891b2); color: white; font-family: sans-serif; }', '// Declarative component pattern\nfunction CourseCard({ title, lessons }) {\n  return `<div class=\"card\"><h2>${title}</h2><p>${lessons} Interactive Lessons</p></div>`;\n}\ndocument.getElementById(\"root\").innerHTML = CourseCard({ title: \"React 19 Mastery\", lessons: 6 });', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(53, 27, 'Props, Lists, Keys & Conditional Rendering', 'Data flows downward in React from parent components to child components through read-only Props.\n\nRendering Lists:\nUse array.map() to turn arrays into JSX elements, and ALWAYS assign a stable, unique key prop (such as item.id — avoid array indexes when items can be reordered or deleted).\n\nConditional Rendering:\n- Ternary operator: {isLoggedIn ? <Dashboard /> : <Login />}\n- Logical AND: {error && <Alert message={error} />}', '<ul id=\"course-list\"></ul>', 'li { font-family: sans-serif; padding: 8px 12px; margin: 6px 0; background: #eff6ff; border-left: 4px solid #2563eb; border-radius: 6px; list-style: none; }', 'const topics = [\n  { id: 1, name: \"JSX & Props\" },\n  { id: 2, name: \"useState & Events\" },\n  { id: 3, name: \"React Router\" }\n];\ndocument.getElementById(\"course-list\").innerHTML = topics\n  .map((t) => `<li>#${t.id} — ${t.name}</li>`)\n  .join(\"\");', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(54, 28, 'useState, Immutability & Controlled Forms', 'useState gives functional components memory across renders:\nconst [count, setCount] = useState(0);\n\nGolden Rules of State:\n1. Never mutate state directly (e.g., items.push(x) will NOT trigger a re-render). Instead create a new copy: setItems([...items, x]).\n2. When updating state based on the previous value, use the functional updater: setCount((prev) => prev + 1).\n3. Controlled Inputs bind value={text} and onChange={(e) => setText(e.target.value)} so React is the single source of truth.', '<div class=\"counter-box\">\n  <h2>Count: <span id=\"val\">0</span></h2>\n  <button id=\"inc\">+ Increment</button>\n</div>', '.counter-box { font-family: sans-serif; padding: 20px; border: 1px solid #cbd5e1; border-radius: 14px; display: inline-block; }\nbutton { background: #2563eb; color: white; border: none; padding: 10px 18px; border-radius: 10px; font-weight: bold; cursor: pointer; }', 'let count = 0;\ndocument.getElementById(\"inc\").addEventListener(\"click\", () => {\n  count = count + 1;\n  document.getElementById(\"val\").textContent = count;\n  console.log(\"New state:\", count);\n});', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(55, 28, 'useEffect, Data Fetching & Custom Hooks', 'useEffect synchronizes a component with external systems such as REST APIs, timers, or browser events.\n\nDependency Array Behavior:\n- [] (empty array): runs once after initial mount.\n- [courseId]: runs on mount and whenever courseId changes.\n- Return a cleanup function (() => clearInterval(timer)) to prevent memory leaks and stale state updates.\n\nCustom Hooks:\nExtract reusable stateful logic into functions starting with \"use\" (e.g., useAuth(), useTheme(), useDebounce()).', '<h3>Effect Lifecycle Console</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'console.log(\"1. Component Mounted\");\nconst timer = setTimeout(() => console.log(\"2. API Data Loaded\"), 300);\nconsole.log(\"Cleanup registered for timer:\", timer);', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(56, 29, 'React Router & Role-Based Protected Routes', 'Single-Page Applications (SPAs) switch views instantaneously without full browser reloads using React Router.\n\nCore Building Blocks:\n- <BrowserRouter>, <Routes>, <Route path=\"/courses/:id\" element={<CourseDetail />} />\n- <Link to=\"/courses\"> navigates cleanly without refreshing the page.\n- useParams() reads dynamic URL parameters like :id.\n- ProtectedRoute checks AuthContext (user and role) and redirects unauthorized visitors via <Navigate to=\"/login\" replace />.', '<h3>Route Matcher Demo</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const routes = { \"/\": \"Home\", \"/courses\": \"Course Catalog\", \"/dashboard/student\": \"Student Workspace\" };\nconst currentPath = \"/courses\";\nconsole.log(\"Matched View:\", routes[currentPath] || \"404 Fallback\");', 1, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(57, 29, 'Context API, Theme Switching & Vite Optimization', 'Passing props through 5+ nested components (\"prop drilling\") becomes messy fast. React Context lets any component read global data like Auth user or Light/Dark theme directly.\n\nPattern:\n1. Create Context with createContext(null).\n2. Wrap your app in <ThemeProvider> / <AuthProvider>.\n3. Consume values cleanly via a custom hook like useTheme().\n\nWhen deploying with Vite, run npm run lint and npm run build to verify zero errors and generate minified production assets.', '<h3>Global Context Pattern</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const appContext = { theme: \"dark\", user: { name: \"Student\", role: \"student\" } };\nconsole.log(\"Active Theme:\", appContext.theme);\nconsole.log(\"Authenticated Role:\", appContext.user.role);', 2, '2026-11-29 22:28:08', '2026-11-29 22:28:08'),
(58, 30, 'Python Syntax, Variables, Types & Indentation', 'Python is renowned for its clean, human-readable syntax and versatility across web backends, AI/ML, automation, and scripting.\n\nCore Rules:\n1. Indentation (4 spaces) defines code blocks instead of curly braces {}.\n2. Dynamic Typing: Variables do not require explicit type declarations.\n   name = \"Abeje\"       # str\n   age = 22             # int\n   gpa = 3.85           # float\n   is_enrolled = True   # bool\n3. f-Strings: Format strings cleanly -> print(f\"Hello, {name}!\")\n\nControl Flow:\nif score >= 70:\n    print(\"Passed\")\nelif score >= 50:\n    print(\"Retake\")\nelse:\n    print(\"Failed\")', '<pre class=\"py-code\">name = \"Python Learner\"\nscore = 92\nif score >= 70:\n    print(f\"Congrats {name}, you passed with {score}%!\")</pre>', '.py-code { background: #0f172a; color: #38bdf8; padding: 18px; border-radius: 12px; font-family: monospace; line-height: 1.6; }', 'console.log(\"Congrats Python Learner, you passed with 92%!\");', 1, '2026-11-29 22:33:53', '2026-11-29 22:33:53'),
(59, 30, 'Functions, Default Parameters & Error Handling', 'Functions keep Python code DRY (Don\'t Repeat Yourself) and easy to test.\n\ndef calculate_grade(points, total=100):\n    return round((points / total) * 100, 1)\n\nException Handling:\nUse try / except / finally to catch runtime errors like ZeroDivisionError or ValueError without crashing the application:\n\ntry:\n    result = 100 / count\nexcept ZeroDivisionError:\n    print(\"Count cannot be zero.\")', '<pre class=\"py-code\">def greet(user=\"Student\"):\n    return f\"Welcome to Python, {user}!\"\n\nprint(greet(\"Abeje\"))</pre>', '.py-code { background: #0f172a; color: #fbbf24; padding: 18px; border-radius: 12px; font-family: monospace; line-height: 1.6; }', 'console.log(\"Welcome to Python, Abeje!\");', 2, '2026-11-29 22:33:53', '2026-11-29 22:33:53'),
(60, 31, 'Lists, Tuples, Sets, Dictionaries & Comprehensions', 'Choosing the right Python data structure makes your programs faster and simpler:\n\n1. List [1, 2, 3]: Ordered, mutable collection.\n2. Tuple (1, 2, 3): Ordered, immutable collection (great for fixed coordinates).\n3. Set {1, 2, 3}: Unordered collection of unique items (instant O(1) membership checks).\n4. Dict {\"name\": \"Python\", \"version\": 3.13}: Key-value hash map.\n\nList Comprehension:\nsquares = [x ** 2 for x in range(1, 6)]  # [1, 4, 9, 16, 25]', '<pre class=\"py-code\">squares = [x ** 2 for x in range(1, 6)]\nprint(squares)</pre>', '.py-code { background: #0f172a; color: #34d399; padding: 18px; border-radius: 12px; font-family: monospace; }', 'const squares = [1, 2, 3, 4, 5].map((x) => x ** 2);\nconsole.log(\"Squares:\", JSON.stringify(squares));', 1, '2026-11-29 22:33:53', '2026-11-29 22:33:53'),
(61, 31, 'Object-Oriented Programming: Classes, __init__ & Inheritance', 'OOP bundles data (attributes) and behavior (methods) into reusable blueprints called Classes.\n\nclass Course:\n    def __init__(self, title, level):\n        self.title = title\n        self.level = level\n\n    def summary(self):\n        return f\"{self.title} ({self.level})\"\n\nKey Pillars:\n- Encapsulation: Grouping state and methods.\n- Inheritance: Creating specialized subclasses (e.g., VideoCourse(Course)).\n- Polymorphism: Subclasses overriding shared methods with custom behavior.', '<pre class=\"py-code\">class Student:\n    def __init__(self, name):\n        self.name = name\n    def intro(self):\n        return f\"Hi, I am {self.name}\"</pre>', '.py-code { background: #0f172a; color: #60a5fa; padding: 18px; border-radius: 12px; font-family: monospace; line-height: 1.6; }', 'console.log(\"Hi, I am Abeje\");', 2, '2026-11-29 22:33:53', '2026-11-29 22:33:53'),
(62, 32, 'File I/O, Context Managers (with) & JSON', 'Always open files in Python using the \"with\" context manager so the operating system file handle closes automatically even if an exception occurs:\n\nimport json\nwith open(\"students.json\", \"r\", encoding=\"utf-8\") as f:\n    data = json.load(f)\n\nCommon File Modes:\n- \"r\": read\n- \"w\": write (overwrites existing file)\n- \"a\": append to end of file', '<h3>Python JSON Workflow</h3>', 'body { font-family: sans-serif; padding: 16px; }', 'const students = [{ name: \"Abeje\", lang: \"Python\" }];\nconsole.log(\"Saved JSON:\", JSON.stringify(students));', 1, '2026-11-29 22:33:53', '2026-11-29 22:33:53'),
(63, 32, 'Virtual Environments (venv), pip & Intro to FastAPI', 'Professional Python projects isolate their dependencies inside a Virtual Environment so packages from one project never conflict with another.\n\nStandard Workflow:\n1. Create venv: python -m venv .venv\n2. Activate venv and install packages: pip install fastapi uvicorn\n3. Freeze dependencies: pip freeze > requirements.txt\n\nWith FastAPI, you can spin up high-performance REST APIs with automatic OpenAPI documentation in just a few lines of Python!', '<pre class=\"py-code\">from fastapi import FastAPI\napp = FastAPI()\n\n@app.get(\"/health\")\ndef health():\n    return {\"status\": \"ok\"}</pre>', '.py-code { background: #0f172a; color: #38bdf8; padding: 18px; border-radius: 12px; font-family: monospace; line-height: 1.6; }', 'console.log(JSON.stringify({ status: \"ok\", framework: \"FastAPI\" }));', 2, '2026-11-29 22:33:53', '2026-11-29 22:33:53'),
(67, 35, '1.1 Primary Keys, Foreign Keys & Normalization', 'Study Note: A Primary Key uniquely identifies each row in a table, while a Foreign Key links related tables (e.g., courses.category_id -> categories.id). Normalization reduces duplicate data.', '<div class=\"schema\"><h3>Relational Schema Note</h3><p>users (1) ---< enrollments >--- (N) courses</p></div>', '.schema { border-left: 4px solid #0284c7; background: #f0f9ff; padding: 14px; border-radius: 8px; }', 'console.log(\"1NF, 2NF, 3NF checklist loaded\");', 1, '2026-11-30 20:26:45', '2026-11-30 20:26:45'),
(68, 36, '2.1 SELECT, WHERE, JOIN & Aggregations', 'Study Note: Use INNER JOIN / LEFT JOIN to combine related tables, WHERE to filter rows, and GROUP BY with COUNT() to summarize metrics.', '<div><h3>SQL Query Builder Note</h3><pre>SELECT c.title, COUNT(e.id) AS total FROM courses c LEFT JOIN enrollments e ON c.id = e.course_id GROUP BY c.id;</pre></div>', 'pre { background: #0f172a; color: #38bdf8; padding: 14px; border-radius: 10px; overflow-x: auto; }', 'console.log(\"JOIN query verified\");', 1, '2026-11-30 20:26:45', '2026-11-30 20:26:45'),
(76, 43, '1.1 Initializing a Repository & Commits', 'Study Note: Git tracks project history in three areas — Working Directory, Staging Area (Index), and Local Repository (.git).\n\nEssential commands:\n- git init\n- git status\n- git add .\n- git commit -m \"feat: initial setup\"\n\nBest Practice: Write clear commit messages describing what changed and why.', '<div class=\"card\"><h2>Git Workflow</h2><p id=\"status\">Step 1: git init -> git add . -> git commit</p><button id=\"demoBtn\">Run Check</button></div>', 'body { font-family: system-ui, sans-serif; padding: 20px; } .card { border: 2px solid #2563eb; border-radius: 12px; padding: 16px; } button { background: #2563eb; color: #fff; border: 0; padding: 8px 14px; border-radius: 8px; cursor: pointer; }', 'document.getElementById(\"demoBtn\")?.addEventListener(\"click\", () => { const el = document.getElementById(\"status\"); if (el) el.textContent = \"Repository ready for commit!\"; console.log(\"Git commit simulated\"); });', 1, '2026-11-30 20:30:18', '2026-11-30 20:30:18'),
(77, 43, '1.2 Inspecting History & .gitignore Files', 'Study Note: Use \"git log --oneline\" to review commits and add \".env\", \"node_modules/\", and \"dist/\" inside .gitignore so sensitive credentials and build files stay out of GitHub.', '<div><h3>Ignored Files Example</h3><ul><li>.env</li><li>node_modules/</li><li>dist/</li></ul></div>', 'ul { line-height: 1.8; color: #1e293b; } li { font-family: monospace; }', 'console.log(\"Always keep .env inside .gitignore\");', 2, '2026-11-30 20:30:18', '2026-11-30 20:30:18'),
(78, 44, '2.1 Feature Branches, Pull Requests & Remote Push', 'Study Note: Create a feature branch with \"git checkout -b feature/ui\" before editing code. Push using \"git push -u origin feature/ui\" and open a Pull Request on GitHub to review and merge safely.', '<div><h3>GitHub Branching</h3><p>main &lt;- feature/ui-polish</p></div>', 'p { background: #eff6ff; color: #1d4ed8; padding: 10px 14px; border-radius: 8px; font-weight: 600; }', 'console.log(\"Branch workflow ready\");', 1, '2026-11-30 20:30:18', '2026-11-30 20:30:18'),
(79, 45, '1.1 Setting Up Express Routes & JSON APIs', 'Study Note: Express.js organizes backend endpoints cleanly using routers and controllers. Enable express.json() middleware to read request bodies and return consistent HTTP status codes (200, 201, 400, 401, 404).', '<div><h3>REST API Endpoints</h3><ul id=\"routes\"><li>GET /api/courses</li><li>POST /api/courses</li></ul></div>', 'li { font-family: monospace; margin: 6px 0; color: #0f172a; }', 'console.log(\"Express JSON server ready\");', 1, '2026-11-30 20:30:19', '2026-11-30 20:30:19'),
(80, 46, '2.1 Middleware, JWT Authentication & Parameterized SQL', 'Study Note: Middleware intercepts requests to verify JWT tokens and check user roles before controllers run. Always hash passwords with bcrypt and use parameterized (?) queries in mysql2 to block SQL injection.', '<div><h3>Security Note</h3><p>Use bcrypt + JWT + parameterized (?) queries.</p></div>', 'p { background: #fefce8; border: 1px solid #f59e0b; padding: 12px; border-radius: 8px; }', 'console.log(\"Auth and SQL security checked\");', 1, '2026-11-30 20:30:19', '2026-11-30 20:30:19'),
(81, 47, 'Semantic HTML5, Accessibility (ARIA) & SEO Guide', 'COMPREHENSIVE STUDY NOTE:\n\n1. Why Semantic HTML Matters:\nSemantic elements (<header>, <nav>, <main>, <article>, <section>, <aside>, <footer>) give clear meaning to browsers, screen readers, and search engines.\n\n2. Accessibility Checklist:\n- Always include descriptive alt text on <img> tags.\n- Use one <h1> per page and keep heading levels sequential (h1 -> h2 -> h3).\n- Associate every form <input> with a <label for=\"id\">.\n- Use <button> for actions and <a href> for navigation.\n\n3. Common Pitfalls:\nAvoid wrapping clickable actions inside plain <div> elements without keyboard support or ARIA roles.', '<main><article><h1>Semantic HTML5</h1><p>Accessible markup helps every user and improves SEO.</p><button type=\"button\" id=\"a11yBtn\">Test Focus</button></article></main>', 'body { font-family: system-ui, sans-serif; padding: 20px; } button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }', 'document.getElementById(\"a11yBtn\")?.addEventListener(\"click\", () => console.log(\"Accessible button clicked\"));', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(82, 47, 'Modern CSS Grid, Flexbox & Custom Properties', 'COMPREHENSIVE STUDY NOTE:\n\n1. Flexbox vs. CSS Grid:\n- Use Flexbox for 1-dimensional layouts (single row or single column, such as navbars and button groups).\n- Use CSS Grid for 2-dimensional layouts (rows and columns together, such as dashboards and card galleries).\n\n2. Responsive Auto-Fit Grid Pattern:\ngrid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n\n3. CSS Custom Properties (Variables):\nDefine design tokens inside :root { --brand-blue: #2563eb; --brand-gold: #f59e0b; } to switch themes cleanly without duplicating CSS rules.', '<section class=\"grid\"><div class=\"box\">Card 1</div><div class=\"box\">Card 2</div><div class=\"box\">Card 3</div></section>', ':root { --brand: #2563eb; --accent: #06b6d4; } .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; } .box { padding: 18px; border-radius: 12px; background: linear-gradient(135deg, var(--brand), var(--accent)); color: #fff; font-weight: 700; text-align: center; }', 'console.log(\"Responsive CSS Grid loaded\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(83, 48, 'Closures, Scope, Hoisting & The Event Loop', 'COMPREHENSIVE STUDY NOTE:\n\n1. Scope & Closures:\nA closure occurs when an inner function remembers variables from its outer lexical scope even after the outer function has returned. Closures are widely used for private state, memoization, and event handlers.\n\n2. Hoisting & Temporal Dead Zone (TDZ):\n- Function declarations are hoisted completely.\n- let and const are hoisted into the TDZ and throw a ReferenceError if accessed before declaration.\n\n3. Event Loop Execution Order:\n1) Synchronous Call Stack\n2) Microtask Queue (Promise.then, queueMicrotask)\n3) Macrotask Queue (setTimeout, DOM events)', '<div class=\"demo\"><button id=\"inc\">Increment Counter</button><p id=\"out\">Count: 0</p></div>', 'button { background: #2563eb; color: #fff; border: 0; padding: 10px 16px; border-radius: 8px; cursor: pointer; }', 'function createCounter() { let count = 0; return () => ++count; } const next = createCounter(); document.getElementById(\"inc\")?.addEventListener(\"click\", () => { const val = next(); document.getElementById(\"out\").textContent = \"Count: \" + val; console.log(\"Closure count:\", val); });', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(84, 48, 'Promises, Async/Await & Defensive Error Handling', 'COMPREHENSIVE STUDY NOTE:\n\n1. Promise States:\nEvery Promise starts as Pending and settles into either Fulfilled or Rejected.\n\n2. Async/Await Pattern:\nAlways wrap await calls in try { ... } catch (err) { ... } finally { ... }. For independent requests, run them concurrently with Promise.all([req1, req2]) instead of awaiting sequentially.\n\n3. Fetch API Caveat:\nfetch() only rejects on network failures. Always check if (!response.ok) throw new Error(\"HTTP \" + response.status) before parsing JSON.', '<div id=\"log\">Running async demo...</div>', '#log { font-family: monospace; background: #0f172a; color: #38bdf8; padding: 14px; border-radius: 10px; }', 'async function loadDemo() { const tasks = [Promise.resolve(\"Users loaded\"), Promise.resolve(\"Courses loaded\")]; const results = await Promise.all(tasks); document.getElementById(\"log\").textContent = results.join(\" | \"); console.log(results); } loadDemo();', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(85, 49, 'Component Lifecycle, Keys & Immutability Rules', 'COMPREHENSIVE STUDY NOTE:\n\n1. One-Way Data Flow & Immutability:\nNever mutate React state arrays or objects directly (avoid state.push()). Always create new references using spread syntax ([...items, newItem]) or .map() / .filter().\n\n2. Stable List Keys:\nUse unique database IDs (key={item.id}) instead of array indexes when items can be reordered, filtered, or deleted.\n\n3. Rules of Hooks:\n- Call Hooks only at the top level of React function components or custom hooks.\n- Always clean up timers, subscriptions, and event listeners inside the useEffect return function.', '<div><h3>React State Best Practice</h3><pre>setItems((prev) => [...prev, newItem]);</pre></div>', 'pre { background: #1e293b; color: #fbbf24; padding: 12px; border-radius: 8px; }', 'console.log(\"Immutable state updates keep React rendering predictable\");', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(86, 49, 'Context API, Custom Hooks & Performance Tuning', 'COMPREHENSIVE STUDY NOTE:\n\n1. Custom Hooks:\nExtract reusable stateful logic (like useAuth, useTheme, or useFetch) into functions starting with \"use\" so components remain clean and modular.\n\n2. Context API Best Practices:\nUse Context for global cross-cutting state (authentication, theme, language). Avoid storing fast-changing form inputs in top-level Context to prevent unnecessary re-renders.\n\n3. Memoization:\nUse useMemo for expensive derived computations and useCallback when passing stable function references to memoized child components.', '<div><h3>Custom Hook Blueprint</h3><p>useAuth() + useTheme() keep App.jsx clean and modular.</p></div>', 'p { color: #1d4ed8; font-weight: 600; }', 'console.log(\"Custom hooks & Context patterns loaded\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(87, 50, 'Python Data Structures, Comprehensions & Time Complexity', 'COMPREHENSIVE STUDY NOTE:\n\n1. Choosing the Right Data Structure:\n- list: Ordered, mutable sequence (fast append O(1), lookup O(n)).\n- tuple: Ordered, immutable sequence (safe for fixed records and dict keys).\n- dict: Key-value hash map (average O(1) lookup and insert).\n- set: Unordered unique elements (fast membership test O(1)).\n\n2. List & Dict Comprehensions:\nsquares = [x * x for x in range(10) if x % 2 == 0]\n\n3. Generators:\nUse yield instead of returning huge lists when processing large files so memory usage stays constant O(1).', '<div><h3>Python Lookup Complexity</h3><ul><li>list in check: O(n)</li><li>dict / set lookup: O(1)</li></ul></div>', 'li { font-family: monospace; margin: 4px 0; }', 'console.log(\"Python data structures note loaded\");', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(88, 50, 'Object-Oriented Python, Context Managers & Virtual Envs', 'COMPREHENSIVE STUDY NOTE:\n\n1. Clean OOP in Python:\nDefine classes with __init__ for state, @property for controlled getters/setters, and __repr__ for readable debugging.\n\n2. Context Managers (with statement):\nAlways open files using \"with open(path, encoding=\"utf-8\") as f:\" so file descriptors close automatically even when exceptions occur.\n\n3. Dependency Isolation:\nCreate a virtual environment (python -m venv .venv) and pin packages in requirements.txt so projects run identically across machines.', '<div><h3>Python Context Manager Note</h3><pre>with open(\"notes.txt\", \"r\") as f:\n    data = f.read()</pre></div>', 'pre { background: #0f172a; color: #38bdf8; padding: 12px; border-radius: 8px; }', 'console.log(\"OOP and venv best practices reviewed\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(89, 51, 'Mobile UI Ergonomics, Navigation Stacks & State Persistence', 'COMPREHENSIVE STUDY NOTE:\n\n1. Touch Targets & Ergonomics:\nKeep interactive buttons at least 44x44px to prevent mistaps on smartphones. Respect safe-area insets (notches and bottom gesture bars).\n\n2. Navigation Patterns:\n- Stack Navigator: Screen-to-screen drill-down with back history.\n- Tab Navigator: Top-level sections accessible with one thumb.\n- Drawer Navigator: Secondary settings and profile links.\n\n3. Local Persistence:\nStore authentication tokens in secure keychain/keystore storage, and cache non-sensitive preferences in AsyncStorage or SQLite.', '<div class=\"phone\"><header>Mobile Screen</header><button>44px+ Touch Target</button></div>', '.phone { max-width: 280px; border: 2px solid #2563eb; border-radius: 18px; padding: 16px; } button { width: 100%; min-height: 46px; background: #2563eb; color: #fff; border: 0; border-radius: 12px; font-weight: 700; margin-top: 12px; }', 'console.log(\"Mobile touch target ergonomics checked\");', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(90, 51, 'Offline-First Sync, API Pagination & Mobile Performance', 'COMPREHENSIVE STUDY NOTE:\n\n1. Offline-First Architecture:\nDisplay cached data immediately on launch, sync changes when connectivity returns, and show clear offline banners instead of crashing.\n\n2. List Virtualization & Pagination:\nNever render thousands of items at once on mobile. Use virtualized lists (FlatList / RecyclerView) and cursor or page-based API pagination.\n\n3. Battery & Network Efficiency:\nCompress images, debounce search queries (250-350ms), and cancel in-flight network requests when screens unmount.', '<div><h3>Mobile Performance Checklist</h3><p>Virtualize lists + Debounce search + Cache offline data.</p></div>', 'p { background: #ecfeff; border-left: 4px solid #06b6d4; padding: 10px 14px; border-radius: 8px; }', 'console.log(\"Mobile offline & pagination notes loaded\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(91, 52, 'Supervised Learning, Bias-Variance Tradeoff & Overfitting', 'COMPREHENSIVE STUDY NOTE:\n\n1. Dataset Splitting:\nSplit labeled datasets into Training (70%), Validation (15%), and Test (15%) sets. Never leak test data into scaling or feature selection.\n\n2. Underfitting vs. Overfitting:\n- High Bias (Underfitting): Model is too simple and performs poorly on both training and validation data.\n- High Variance (Overfitting): Model memorizes training noise and fails to generalize to unseen data.\n\n3. Preventing Overfitting:\nUse cross-validation, L1/L2 regularization, dropout (in neural networks), early stopping, and more diverse training examples.', '<div><h3>ML Split Rule</h3><p>70% Train | 15% Validation | 15% Unseen Test</p></div>', 'p { background: #eff6ff; color: #1e3a8a; padding: 12px; border-radius: 10px; font-weight: 700; }', 'console.log(\"Bias-variance tradeoff note loaded\");', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(92, 52, 'Evaluation Metrics (Precision, Recall, F1) & Model Deployment', 'COMPREHENSIVE STUDY NOTE:\n\n1. Beyond Accuracy:\nAccuracy can be misleading on imbalanced datasets (such as fraud or disease detection).\n- Precision = TP / (TP + FP): How reliable are positive predictions?\n- Recall = TP / (TP + FN): How many actual positives were caught?\n- F1 Score: Harmonic mean balancing Precision and Recall.\n\n2. Regression Metrics:\nUse MAE, MSE, RMSE, and R-squared for continuous numeric predictions.\n\n3. Production Deployment:\nServe trained models behind versioned REST APIs, validate input schemas strictly, and monitor prediction drift over time.', '<div><h3>Classification Metrics</h3><pre>F1 = 2 * (Precision * Recall) / (Precision + Recall)</pre></div>', 'pre { background: #0f172a; color: #fbbf24; padding: 12px; border-radius: 8px; }', 'console.log(\"Model evaluation metrics reviewed\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(93, 53, 'Git Internals, Merge vs. Rebase & Conflict Resolution', 'COMPREHENSIVE STUDY NOTE:\n\n1. How Git Stores Data:\nGit stores content-addressed snapshots (blobs for file contents, trees for directories, commits pointing to parent commits) identified by cryptographic hashes.\n\n2. Merge vs. Rebase:\n- git merge preserves true branch history with a merge commit (safe on shared branches).\n- git rebase replays local commits cleanly onto the latest main branch for linear history (never rebase commits already pushed to a shared branch).\n\n3. Resolving Merge Conflicts:\nInspect conflict markers (<<<<<<<, =======, >>>>>>>), keep the intended code, run tests, then stage with git add and complete the merge commit.', '<div><h3>Conflict Resolution Steps</h3><ol><li>Edit conflict markers</li><li>Run tests</li><li>git add . &amp;&amp; git commit</li></ol></div>', 'ol { line-height: 1.8; color: #1e293b; }', 'console.log(\"Git merge and rebase strategy reviewed\");', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(94, 53, 'Pull Requests, Conventional Commits & Undo Safety', 'COMPREHENSIVE STUDY NOTE:\n\n1. Conventional Commits:\nUse clear prefixes: feat:, fix:, style:, refactor:, docs:, chore:. This makes project history readable and enables automated changelogs.\n\n2. Safe Undo Commands:\n- git restore <file>: Discard unstaged working tree edits.\n- git revert <commit>: Safely undo a pushed commit by creating a new inverse commit.\n- git stash: Temporarily shelve unfinished work while switching branches.\n\n3. GitHub Collaboration:\nProtect the main branch, require Pull Request reviews, and attach screenshots for UI changes.', '<div><h3>Conventional Commit Example</h3><pre>git commit -m \"feat(courses): add 9-course catalog layout\"</pre></div>', 'pre { background: #0f172a; color: #38bdf8; padding: 12px; border-radius: 8px; }', 'console.log(\"Conventional commits & safe undo ready\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(95, 54, 'B-Tree Indexing, EXPLAIN Plans & Query Optimization', 'COMPREHENSIVE STUDY NOTE:\n\n1. Why Indexes Speed Up Queries:\nWithout an index, MySQL performs a Full Table Scan (reading every row). A B-Tree index lets the engine jump directly to matching rows in O(log n) time.\n\n2. Indexing Guidelines:\n- Index foreign keys, UNIQUE columns, and columns frequently used in WHERE, JOIN, and ORDER BY clauses.\n- Avoid over-indexing write-heavy tables because every INSERT/UPDATE must update each index.\n\n3. Profiling with EXPLAIN:\nPrefix slow SELECT queries with EXPLAIN to check whether indexes are being used and avoid SELECT * in production APIs.', '<div><h3>Query Profiling</h3><pre>EXPLAIN SELECT id, title FROM courses WHERE status = \'published\';</pre></div>', 'pre { background: #0f172a; color: #38bdf8; padding: 12px; border-radius: 8px; }', 'console.log(\"SQL indexing & EXPLAIN notes loaded\");', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(96, 54, 'ACID Transactions, Foreign Key Cascades & Data Integrity', 'COMPREHENSIVE STUDY NOTE:\n\n1. ACID Properties:\n- Atomicity: All statements in a transaction succeed together or roll back completely.\n- Consistency: Constraints and keys remain valid before and after the transaction.\n- Isolation: Concurrent transactions do not corrupt each other.\n- Durability: Committed data survives crashes.\n\n2. Transaction Workflow:\nSTART TRANSACTION; ... COMMIT; (or ROLLBACK; on error).\n\n3. Referential Integrity:\nUse ON DELETE CASCADE for owned child records (e.g., deleting a course removes its modules) and ON DELETE RESTRICT when parent records must not be deleted while referenced.', '<div><h3>ACID Transaction Pattern</h3><pre>START TRANSACTION;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nCOMMIT;</pre></div>', 'pre { background: #1e293b; color: #fbbf24; padding: 12px; border-radius: 8px; }', 'console.log(\"ACID transaction study note loaded\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(97, 55, 'Node.js Non-Blocking Architecture & Layered Express Structure', 'COMPREHENSIVE STUDY NOTE:\n\n1. Single-Threaded Event Loop:\nNode.js excels at I/O-intensive workloads (APIs, database queries, real-time apps) because I/O operations run asynchronously without blocking the main thread.\n\n2. Clean MVC / Layered Folder Structure:\n- routes/: Map URL paths and HTTP methods to middleware and controllers.\n- middleware/: Authenticate JWTs, validate inputs, and check user roles.\n- controllers/: Handle business logic, call MySQL via mysql2/promise, and format JSON responses.\n\n3. Centralized Error Middleware:\nAlways define a 4-parameter error handler (err, req, res, next) at the bottom of server.js so unhandled errors never leak stack traces to clients.', '<div><h3>Express Layering</h3><p>Request -&gt; Middleware -&gt; Route -&gt; Controller -&gt; MySQL Pool</p></div>', 'p { background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px; border-radius: 8px; font-weight: 600; }', 'console.log(\"Layered Express architecture reviewed\");', 1, '2026-11-30 21:19:29', '2026-11-30 21:19:29'),
(98, 55, 'JWT Security, RBAC Authorization & API Hardening', 'COMPREHENSIVE STUDY NOTE:\n\n1. Authentication vs. Authorization:\n- Authentication verifies identity (bcrypt password check + signed JWT).\n- Authorization verifies permissions (RBAC middleware ensuring only admins or course owners can modify protected resources).\n\n2. Essential Backend Security Controls:\n- Hash passwords with bcrypt (cost factor 10-12) and never return password_hash in JSON responses.\n- Validate every incoming body/param before executing SQL.\n- Use parameterized queries (?) with mysql2 to prevent SQL injection.\n- Store JWT_SECRET and DB credentials in .env (excluded from Git).', '<div><h3>API Security Checklist</h3><ul><li>bcrypt hashing</li><li>JWT + RBAC middleware</li><li>Parameterized SQL (?)</li></ul></div>', 'li { font-weight: 600; color: #0f172a; margin: 4px 0; }', 'console.log(\"Backend security checklist verified\");', 2, '2026-11-30 21:19:29', '2026-11-30 21:19:29');

-- --------------------------------------------------------

--
-- Table structure for table `lesson_materials`
--

CREATE TABLE `lesson_materials` (
  `id` int(11) NOT NULL,
  `lesson_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `file_url` varchar(255) NOT NULL,
  `file_type` varchar(50) DEFAULT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lesson_materials`
--

INSERT INTO `lesson_materials` (`id`, `lesson_id`, `title`, `file_url`, `file_type`, `uploaded_at`) VALUES
(1, 2, 'MDN JavaScript Basics Guide', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Variables', 'link', '2026-11-28 22:30:41'),
(2, 5, 'MDN Introduction to DOM Events', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events', 'link', '2026-11-28 22:30:41'),
(3, 67, 'MySQL Schema & JOIN Reference Note', 'https://dev.mysql.com/doc/', 'note', '2026-11-30 20:26:45'),
(4, 76, 'Git Essential Commands Cheat Sheet (Note)', 'https://git-scm.com/doc', 'note', '2026-11-30 20:30:19'),
(5, 79, 'Express & REST API Best Practices Note', 'https://expressjs.com/', 'note', '2026-11-30 20:30:19'),
(6, 1, '4  class-note-pdf-content-1743879861127', 'https://res.cloudinary.com/ythozwkj/image/upload/v1796094482/ab-education/materials/file_bli8vu.pdf', 'pdf', '2026-12-01 03:08:12'),
(7, 6, '8  basics-of-html-part-1-class-note-content-1743880892781', 'https://res.cloudinary.com/ythozwkj/image/upload/v1796094695/ab-education/materials/file_f0h9oa.pdf', 'pdf', '2026-12-01 03:11:38'),
(8, 34, '14 basics-of-css-class-note-content-1743883042843', 'https://res.cloudinary.com/ythozwkj/image/upload/v1796182363/ab-education/materials/file_zrkdmw.pdf', 'pdf', '2026-12-02 03:32:47'),
(9, 8, '14 basics-of-css-class-note-content-1743883042843', 'https://res.cloudinary.com/ythozwkj/image/upload/v1796182492/ab-education/materials/file_edqmzn.pdf', 'pdf', '2026-12-02 03:34:54');

-- --------------------------------------------------------

--
-- Table structure for table `lesson_progress`
--

CREATE TABLE `lesson_progress` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `lesson_id` int(11) NOT NULL,
  `is_completed` tinyint(1) NOT NULL DEFAULT 0,
  `completed_at` datetime DEFAULT NULL,
  `last_accessed_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lesson_progress`
--

INSERT INTO `lesson_progress` (`id`, `user_id`, `lesson_id`, `is_completed`, `completed_at`, `last_accessed_at`) VALUES
(1, 1, 1, 1, '2026-11-28 10:16:43', '2026-11-28 07:16:43'),
(2, 3, 1, 1, '2026-11-28 11:29:57', '2026-11-28 08:29:57'),
(3, 3, 4, 1, '2026-11-29 03:27:37', '2026-11-29 00:27:37'),
(4, 3, 3, 1, '2026-11-29 03:27:44', '2026-11-29 00:27:44'),
(5, 3, 26, 1, '2026-11-30 01:35:02', '2026-11-29 22:35:02'),
(6, 3, 28, 1, '2026-11-30 02:26:20', '2026-11-29 23:26:20'),
(7, 5, 1, 1, '2026-12-01 00:29:23', '2026-11-30 21:29:23'),
(8, 5, 6, 1, '2026-12-01 00:29:35', '2026-11-30 21:29:35'),
(9, 5, 7, 1, '2026-12-01 00:29:39', '2026-11-30 21:29:39'),
(10, 5, 8, 1, '2026-12-01 00:29:45', '2026-11-30 21:29:45'),
(11, 3, 20, 1, '2026-12-02 10:27:08', '2026-12-02 07:27:08'),
(12, 3, 85, 1, '2026-12-02 10:27:36', '2026-12-02 07:27:36'),
(13, 3, 21, 1, '2026-12-02 10:28:28', '2026-12-02 07:28:28'),
(14, 3, 6, 0, NULL, '2026-12-02 21:54:19'),
(16, 3, 7, 1, '2026-12-03 00:54:36', '2026-12-02 21:54:36'),
(17, 7, 7, 1, '2026-12-03 01:17:39', '2026-12-02 22:17:39'),
(18, 7, 20, 1, '2026-12-03 01:17:51', '2026-12-02 22:17:51');

-- --------------------------------------------------------

--
-- Table structure for table `questions`
--

CREATE TABLE `questions` (
  `id` int(11) NOT NULL,
  `quiz_id` int(11) NOT NULL,
  `question_text` text NOT NULL,
  `question_type` enum('mcq','true_false','short_answer') NOT NULL,
  `options` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`options`)),
  `correct_answer` varchar(255) NOT NULL,
  `points` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `questions`
--

INSERT INTO `questions` (`id`, `quiz_id`, `question_text`, `question_type`, `options`, `correct_answer`, `points`) VALUES
(1, 1, 'Which HTML5 tag is used for the most important page heading?', 'mcq', '[\"<head>\", \"<h1>\", \"<header>\", \"<title>\"]', '<h1>', 1),
(2, 1, 'CSS stands for Cascading Style Sheets.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(3, 1, 'Which CSS property is used to change the text color of an element?', 'short_answer', NULL, 'color', 1),
(4, 2, 'Which keyword declares a block-scoped variable that cannot be reassigned?', 'mcq', '[\"var\", \"let\", \"const\", \"static\"]', 'const', 1),
(5, 2, 'In JavaScript, console.log() prints messages to the browser console.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(6, 2, 'Which DOM method attaches an event handler to an element without overwriting existing handlers?', 'short_answer', NULL, 'addEventListener', 1),
(7, 4, 'Which CSS property turns a container into a Flexbox layout?', 'mcq', '[\"Option 1: display: block;\",\"Option 2: display: flex;\",\"Option 3: position: flex;\",\"Option 4: float: left;\"]', 'Option 2: display: flex;', 1),
(8, 3, 'which one is correct about hyper text markup language?', 'mcq', '[\"option 1 . THF\",\"option 1 . HTML\",\"option 1 . HHTM\",\"option 1 . MHTY\"]', 'option 1 . HTML', 1),
(9, 5, 'Which HTML5 element represents the dominant primary content of a document?', 'mcq', '[\"<main>\", \"<section>\", \"<aside>\", \"<div>\"]', '<main>', 1),
(10, 5, 'Which attribute prevents a form from submitting when an input field is empty?', 'mcq', '[\"required\", \"mandatory\", \"validate\", \"checked\"]', 'required', 1),
(11, 5, 'Semantic HTML improves both screen-reader accessibility and Search Engine Optimization (SEO).', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(12, 5, 'Which attribute provides alternative text for an <img> element if the image cannot load?', 'short_answer', NULL, 'alt', 1),
(13, 5, 'What is the recommended maximum number of top-level <h1> headings per page for clean document hierarchy?', 'mcq', '[\"1\", \"3\", \"5\", \"Unlimited\"]', '1', 1),
(14, 6, 'Which CSS layout module is specifically designed for 2-dimensional layouts (rows and columns simultaneously)?', 'mcq', '[\"CSS Grid\", \"Flexbox\", \"Float\", \"Inline-block\"]', 'CSS Grid', 1),
(15, 6, 'In Flexbox, which property aligns flex items along the main axis?', 'mcq', '[\"justify-content\", \"align-items\", \"flex-wrap\", \"order\"]', 'justify-content', 1),
(16, 6, 'The CSS unit rem is relative to the root <html> element font size.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(17, 6, 'Which CSS at-rule is used to apply different styles based on viewport width?', 'short_answer', NULL, '@media', 1),
(18, 6, 'Which CSS property smoothly animates property value changes over a given duration?', 'mcq', '[\"transition\", \"position\", \"overflow\", \"z-index\"]', 'transition', 1),
(19, 7, 'Which array method returns a brand-new array containing only elements that satisfy a condition?', 'mcq', '[\"filter()\", \"forEach()\", \"push()\", \"findIndex()\"]', 'filter()', 1),
(20, 7, 'Which keyword declares a block-scoped variable that cannot be reassigned?', 'short_answer', NULL, 'const', 1),
(21, 7, 'Arrow functions have their own separate \"this\" binding just like traditional function declarations.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(22, 7, 'What does the spread operator (...) do when used inside an array literal like [...arr1, ...arr2]?', 'mcq', '[\"Combines elements into a new array\", \"Deletes duplicates automatically\", \"Sorts the array alphabetically\", \"Converts the array to JSON\"]', 'Combines elements into a new array', 1),
(23, 7, 'Which array method transforms every item in an array and returns a new array of the same length?', 'mcq', '[\"map()\", \"reduce()\", \"some()\", \"splice()\"]', 'map()', 1),
(24, 8, 'Which of the following is NOT one of the three states of a JavaScript Promise?', 'mcq', '[\"cancelled\", \"pending\", \"fulfilled\", \"rejected\"]', 'cancelled', 1),
(25, 8, 'The await keyword can only be used inside an async function (or top-level ES module).', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(26, 8, 'Which built-in method converts a JSON string into a JavaScript object?', 'mcq', '[\"JSON.parse()\", \"JSON.stringify()\", \"JSON.decode()\", \"Object.toJSON()\"]', 'JSON.parse()', 1),
(27, 8, 'Which keyword pauses execution inside an async function until a Promise settles?', 'short_answer', NULL, 'await', 1),
(28, 8, 'Why should you wrap await calls inside a try/catch block?', 'mcq', '[\"To gracefully handle rejected Promises and errors\", \"To speed up network bandwidth\", \"To convert XML to JSON\", \"To stop browser caching\"]', 'To gracefully handle rejected Promises and errors', 1),
(29, 9, 'Which type of Machine Learning uses labeled input-output pairs during training?', 'mcq', '[\"Supervised Learning\", \"Unsupervised Learning\", \"Reinforcement Learning\", \"Dimensionality Reduction\"]', 'Supervised Learning', 1),
(30, 9, 'Predicting the exact sale price of a house in ETB is an example of which ML problem?', 'mcq', '[\"Regression\", \"Binary Classification\", \"Clustering\", \"Association\"]', 'Regression', 1),
(31, 9, 'Why do we split a dataset into separate training and testing sets?', 'mcq', '[\"To measure how well the model generalizes to unseen data\", \"To increase file size\", \"To remove all numeric columns\", \"To avoid using Python\"]', 'To measure how well the model generalizes to unseen data', 1),
(32, 9, 'K-Means Clustering requires labeled target outputs before it can group data points.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(33, 9, 'Which algorithm is widely used to reduce high-dimensional features while preserving variance?', 'short_answer', NULL, 'PCA', 1),
(34, 9, 'Min-Max Normalization rescales numeric feature values into which standard range?', 'mcq', '[\"0 to 1\", \"-100 to 100\", \"1 to 10\", \"0 to 360\"]', '0 to 1', 1),
(35, 10, 'What does the ReLU activation function output for any negative input value?', 'mcq', '[\"0\", \"-1\", \"1\", \"Infinity\"]', '0', 1),
(36, 10, 'What condition occurs when a model achieves 99% training accuracy but performs poorly on new test data?', 'short_answer', NULL, 'overfitting', 1),
(37, 10, 'Accuracy alone can be misleading when evaluating a model on a highly imbalanced dataset.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(38, 10, 'Which optimization algorithm updates neural network weights step-by-step to minimize the loss function?', 'mcq', '[\"Gradient Descent\", \"Binary Search\", \"Bubble Sort\", \"One-Hot Encoding\"]', 'Gradient Descent', 1),
(39, 10, 'Which metric represents the harmonic mean of Precision and Recall?', 'mcq', '[\"F1-Score\", \"Mean Squared Error\", \"R-Squared\", \"Euclidean Distance\"]', 'F1-Score', 1),
(40, 10, 'Which technique randomly deactivates neurons during training to reduce overfitting?', 'mcq', '[\"Dropout\", \"Tokenization\", \"Upsampling\", \"Concatenation\"]', 'Dropout', 1),
(41, 11, 'What is the default flexDirection value in React Native layouts?', 'mcq', '[\"column\", \"row\", \"row-reverse\", \"grid\"]', 'column', 1),
(42, 11, 'Which React Native component is best for efficiently rendering long scrolling lists with virtualization?', 'mcq', '[\"FlatList\", \"View\", \"TextInput\", \"Modal\"]', 'FlatList', 1),
(43, 11, 'In React Native, plain strings can be placed directly inside a <View> without wrapping them in a <Text> component.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(44, 11, 'Which React Native component serves as the primary container equivalent to an HTML <div>?', 'short_answer', NULL, 'View', 1),
(45, 11, 'What is the main purpose of SafeAreaView in mobile apps?', 'mcq', '[\"Prevent UI from overlapping device notches and status bars\", \"Encrypt database queries\", \"Compress image files\", \"Manage Bluetooth pairing\"]', 'Prevent UI from overlapping device notches and status bars', 1),
(46, 11, 'What is the recommended minimum touch target size for mobile buttons to ensure comfortable tapping?', 'mcq', '[\"44x44 pt/dp\", \"12x12 pt/dp\", \"20x20 pt/dp\", \"100x100 pt/dp\"]', '44x44 pt/dp', 1),
(47, 12, 'Which navigator displays primary destinations permanently at the bottom of the screen within thumb reach?', 'mcq', '[\"Bottom Tab Navigator\", \"Stack Navigator\", \"Modal Navigator\", \"Hidden Navigator\"]', 'Bottom Tab Navigator', 1),
(48, 12, 'Which package format is required by Google Play Console for modern Android production releases?', 'short_answer', NULL, 'AAB', 1),
(49, 12, 'Sensitive JWT authentication tokens should be stored in encrypted SecureStore/Keychain rather than plain unencrypted storage.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(50, 12, 'Which Apple platform is used to distribute beta builds to iOS testers before public App Store launch?', 'mcq', '[\"TestFlight\", \"Gradle\", \"Firebase CLI\", \"Play Protect\"]', 'TestFlight', 1),
(51, 12, 'When is the best time to request camera or location permissions from a mobile user?', 'mcq', '[\"Right when the user activates the feature needing it\", \"Immediately on splash screen launch\", \"Never ask the user\", \"Only after uninstalling\"]', 'Right when the user activates the feature needing it', 1),
(52, 12, 'Which file extension is used for compiled iOS application packages?', 'mcq', '[\"IPA\", \"EXE\", \"DMG\", \"APK\"]', 'IPA', 1),
(53, 14, 'Which HTML5 element represents the dominant primary content of a document?', 'mcq', '[\"<main>\", \"<section>\", \"<aside>\", \"<div>\"]', '<main>', 1),
(54, 14, 'Which attribute prevents a form from submitting when an input field is empty?', 'mcq', '[\"required\", \"mandatory\", \"validate\", \"checked\"]', 'required', 1),
(55, 14, 'Semantic HTML improves both screen-reader accessibility and Search Engine Optimization (SEO).', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(56, 14, 'Which attribute provides alternative text for an <img> element if the image cannot load?', 'short_answer', NULL, 'alt', 1),
(57, 14, 'What is the recommended maximum number of top-level <h1> headings per page for clean document hierarchy?', 'mcq', '[\"1\", \"3\", \"5\", \"Unlimited\"]', '1', 1),
(58, 15, 'Which CSS layout module is specifically designed for 2-dimensional layouts (rows and columns simultaneously)?', 'mcq', '[\"CSS Grid\", \"Flexbox\", \"Float\", \"Inline-block\"]', 'CSS Grid', 1),
(59, 15, 'In Flexbox, which property aligns flex items along the main axis?', 'mcq', '[\"justify-content\", \"align-items\", \"flex-wrap\", \"order\"]', 'justify-content', 1),
(60, 15, 'The CSS unit rem is relative to the root <html> element font size.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(61, 15, 'Which CSS at-rule is used to apply different styles based on viewport width?', 'short_answer', NULL, '@media', 1),
(62, 15, 'Which CSS property smoothly animates property value changes over a given duration?', 'mcq', '[\"transition\", \"position\", \"overflow\", \"z-index\"]', 'transition', 1),
(63, 16, 'Which array method returns a brand-new array containing only elements that satisfy a condition?', 'mcq', '[\"filter()\", \"forEach()\", \"push()\", \"findIndex()\"]', 'filter()', 1),
(64, 16, 'Which keyword declares a block-scoped variable that cannot be reassigned?', 'short_answer', NULL, 'const', 1),
(65, 16, 'Arrow functions have their own separate \"this\" binding just like traditional function declarations.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(66, 16, 'What does the spread operator (...) do when used inside an array literal like [...arr1, ...arr2]?', 'mcq', '[\"Combines elements into a new array\", \"Deletes duplicates automatically\", \"Sorts the array alphabetically\", \"Converts the array to JSON\"]', 'Combines elements into a new array', 1),
(67, 16, 'Which array method transforms every item in an array and returns a new array of the same length?', 'mcq', '[\"map()\", \"reduce()\", \"some()\", \"splice()\"]', 'map()', 1),
(68, 17, 'Which of the following is NOT one of the three states of a JavaScript Promise?', 'mcq', '[\"cancelled\", \"pending\", \"fulfilled\", \"rejected\"]', 'cancelled', 1),
(69, 17, 'The await keyword can only be used inside an async function (or top-level ES module).', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(70, 17, 'Which built-in method converts a JSON string into a JavaScript object?', 'mcq', '[\"JSON.parse()\", \"JSON.stringify()\", \"JSON.decode()\", \"Object.toJSON()\"]', 'JSON.parse()', 1),
(71, 17, 'Which keyword pauses execution inside an async function until a Promise settles?', 'short_answer', NULL, 'await', 1),
(72, 17, 'Why should you wrap await calls inside a try/catch block?', 'mcq', '[\"To gracefully handle rejected Promises and errors\", \"To speed up network bandwidth\", \"To convert XML to JSON\", \"To stop browser caching\"]', 'To gracefully handle rejected Promises and errors', 1),
(73, 18, 'Which type of Machine Learning uses labeled input-output pairs during training?', 'mcq', '[\"Supervised Learning\", \"Unsupervised Learning\", \"Reinforcement Learning\", \"Dimensionality Reduction\"]', 'Supervised Learning', 1),
(74, 18, 'Predicting the exact sale price of a house in ETB is an example of which ML problem?', 'mcq', '[\"Regression\", \"Binary Classification\", \"Clustering\", \"Association\"]', 'Regression', 1),
(75, 18, 'Why do we split a dataset into separate training and testing sets?', 'mcq', '[\"To measure how well the model generalizes to unseen data\", \"To increase file size\", \"To remove all numeric columns\", \"To avoid using Python\"]', 'To measure how well the model generalizes to unseen data', 1),
(76, 18, 'K-Means Clustering requires labeled target outputs before it can group data points.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(77, 18, 'Which algorithm is widely used to reduce high-dimensional features while preserving variance?', 'short_answer', NULL, 'PCA', 1),
(78, 18, 'Min-Max Normalization rescales numeric feature values into which standard range?', 'mcq', '[\"0 to 1\", \"-100 to 100\", \"1 to 10\", \"0 to 360\"]', '0 to 1', 1),
(79, 19, 'What does the ReLU activation function output for any negative input value?', 'mcq', '[\"0\", \"-1\", \"1\", \"Infinity\"]', '0', 1),
(80, 19, 'What condition occurs when a model achieves 99% training accuracy but performs poorly on new test data?', 'short_answer', NULL, 'overfitting', 1),
(81, 19, 'Accuracy alone can be misleading when evaluating a model on a highly imbalanced dataset.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(82, 19, 'Which optimization algorithm updates neural network weights step-by-step to minimize the loss function?', 'mcq', '[\"Gradient Descent\", \"Binary Search\", \"Bubble Sort\", \"One-Hot Encoding\"]', 'Gradient Descent', 1),
(83, 19, 'Which metric represents the harmonic mean of Precision and Recall?', 'mcq', '[\"F1-Score\", \"Mean Squared Error\", \"R-Squared\", \"Euclidean Distance\"]', 'F1-Score', 1),
(84, 19, 'Which technique randomly deactivates neurons during training to reduce overfitting?', 'mcq', '[\"Dropout\", \"Tokenization\", \"Upsampling\", \"Concatenation\"]', 'Dropout', 1),
(85, 20, 'What is the default flexDirection value in React Native layouts?', 'mcq', '[\"column\", \"row\", \"row-reverse\", \"grid\"]', 'column', 1),
(86, 20, 'Which React Native component is best for efficiently rendering long scrolling lists with virtualization?', 'mcq', '[\"FlatList\", \"View\", \"TextInput\", \"Modal\"]', 'FlatList', 1),
(87, 20, 'In React Native, plain strings can be placed directly inside a <View> without wrapping them in a <Text> component.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(88, 20, 'Which React Native component serves as the primary container equivalent to an HTML <div>?', 'short_answer', NULL, 'View', 1),
(89, 20, 'What is the main purpose of SafeAreaView in mobile apps?', 'mcq', '[\"Prevent UI from overlapping device notches and status bars\", \"Encrypt database queries\", \"Compress image files\", \"Manage Bluetooth pairing\"]', 'Prevent UI from overlapping device notches and status bars', 1),
(90, 20, 'What is the recommended minimum touch target size for mobile buttons to ensure comfortable tapping?', 'mcq', '[\"44x44 pt/dp\", \"12x12 pt/dp\", \"20x20 pt/dp\", \"100x100 pt/dp\"]', '44x44 pt/dp', 1),
(91, 21, 'Which navigator displays primary destinations permanently at the bottom of the screen within thumb reach?', 'mcq', '[\"Bottom Tab Navigator\", \"Stack Navigator\", \"Modal Navigator\", \"Hidden Navigator\"]', 'Bottom Tab Navigator', 1),
(92, 21, 'Which package format is required by Google Play Console for modern Android production releases?', 'short_answer', NULL, 'AAB', 1),
(93, 21, 'Sensitive JWT authentication tokens should be stored in encrypted SecureStore/Keychain rather than plain unencrypted storage.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(94, 21, 'Which Apple platform is used to distribute beta builds to iOS testers before public App Store launch?', 'mcq', '[\"TestFlight\", \"Gradle\", \"Firebase CLI\", \"Play Protect\"]', 'TestFlight', 1),
(95, 21, 'When is the best time to request camera or location permissions from a mobile user?', 'mcq', '[\"Right when the user activates the feature needing it\", \"Immediately on splash screen launch\", \"Never ask the user\", \"Only after uninstalling\"]', 'Right when the user activates the feature needing it', 1),
(96, 21, 'Which file extension is used for compiled iOS application packages?', 'mcq', '[\"IPA\", \"EXE\", \"DMG\", \"APK\"]', 'IPA', 1),
(97, 23, 'In JSX, which attribute is used instead of the standard HTML \"class\" attribute?', 'short_answer', NULL, 'className', 1),
(98, 23, 'Why does React require a unique \"key\" prop when rendering lists with .map()?', 'mcq', '[\"To efficiently track which items changed, were added, or were removed\", \"To encrypt array data\", \"To sort items alphabetically\", \"To style list bullets\"]', 'To efficiently track which items changed, were added, or were removed', 1),
(99, 23, 'Child components should directly modify the props passed to them from a parent component.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(100, 23, 'What must every custom React component name start with so JSX recognizes it as a component rather than an HTML tag?', 'mcq', '[\"An uppercase letter\", \"An underscore\", \"A dollar sign\", \"A number\"]', 'An uppercase letter', 1),
(101, 23, 'Which syntax allows grouping multiple JSX elements without adding an extra DOM node?', 'mcq', '[\"React Fragment (<>...</>)\", \"HTML Table\", \"Inline Script\", \"CSS Grid\"]', 'React Fragment (<>...</>)', 1),
(102, 23, 'Which direction does data naturally flow between React components via props?', 'mcq', '[\"Top-down (parent to child)\", \"Bottom-up only\", \"Randomly\", \"Through CSS files\"]', 'Top-down (parent to child)', 1),
(103, 24, 'Which React Hook is used to manage local state inside a functional component?', 'short_answer', NULL, 'useState', 1),
(104, 24, 'What happens when you pass an empty dependency array [] as the second argument to useEffect?', 'mcq', '[\"The effect runs once after the initial mount\", \"The effect runs on every keystroke\", \"The effect never runs\", \"The component unmounts immediately\"]', 'The effect runs once after the initial mount', 1),
(105, 24, 'React Context helps avoid prop drilling by sharing global values like Auth or Theme across the component tree.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(106, 24, 'Which React Router hook reads dynamic URL segments such as /courses/:id?', 'mcq', '[\"useParams()\", \"useState()\", \"useMemo()\", \"useId()\"]', 'useParams()', 1),
(107, 24, 'What prefix must every Custom React Hook function name start with?', 'mcq', '[\"use\", \"hook\", \"react\", \"get\"]', 'use', 1),
(108, 24, 'Returning a cleanup function inside useEffect helps prevent memory leaks from timers and event listeners.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(109, 25, 'Which keyword is used to define a function in Python?', 'short_answer', NULL, 'def', 1),
(110, 25, 'Which built-in Python data structure is ordered and IMMUTABLE (cannot be changed after creation)?', 'mcq', '[\"Tuple\", \"List\", \"Dictionary\", \"Set\"]', 'Tuple', 1),
(111, 25, 'Python uses indentation (whitespace) rather than curly braces to define code blocks.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(112, 25, 'Which data structure automatically stores only unique values and removes duplicates?', 'mcq', '[\"Set\", \"List\", \"Tuple\", \"String\"]', 'Set', 1),
(113, 25, 'What is the output of len([10, 20, 30, 40]) in Python?', 'mcq', '[\"4\", \"3\", \"40\", \"100\"]', '4', 1),
(114, 25, 'Which Python syntax creates a concise list of squares: [x**2 for x in range(5)]?', 'mcq', '[\"List Comprehension\", \"Decorator\", \"Lambda Tuple\", \"Context Manager\"]', 'List Comprehension', 1),
(115, 26, 'What is the name of the special constructor method automatically called when creating a new Python class instance?', 'short_answer', NULL, '__init__', 1),
(116, 26, 'Which Python keyword opens a file using a context manager so it closes automatically when done?', 'mcq', '[\"with\", \"using\", \"close\", \"defer\"]', 'with', 1),
(117, 26, 'Opening a file in mode \"w\" appends text to the end without erasing previous content.', 'true_false', '[\"True\", \"False\"]', 'False', 1),
(118, 26, 'Which built-in command installs third-party packages from the Python Package Index (PyPI)?', 'mcq', '[\"pip install\", \"npm run\", \"python compile\", \"git install\"]', 'pip install', 1),
(119, 26, 'Why should developers use a Python virtual environment (venv) for each project?', 'mcq', '[\"To isolate project dependencies and avoid package version conflicts\", \"To increase CPU clock speed\", \"To remove the need for functions\", \"To compile Python into HTML\"]', 'To isolate project dependencies and avoid package version conflicts', 1),
(120, 26, 'Which block catches and handles errors raised inside a Python try block?', 'mcq', '[\"except\", \"catch\", \"rescue\", \"trap\"]', 'except', 1),
(121, 35, 'Which command stages modified files for the next commit?', 'mcq', '[\"git add .\", \"git push origin main\", \"git clone\", \"git merge\"]', 'git add .', 1),
(122, 35, 'A .gitignore file prevents untracked secret files like .env from being committed.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(123, 36, 'Which command creates and switches to a new branch named dev?', 'mcq', '[\"git checkout -b dev\", \"git status dev\", \"git pull dev\", \"git reset dev\"]', 'git checkout -b dev', 1),
(124, 36, 'What command sends local commits to a remote repository?', 'short_answer', NULL, 'git push', 1),
(125, 29, 'Which SQL keyword is used to retrieve data from a database table?', 'mcq', '[\"SELECT\", \"INSERT\", \"DROP\", \"ALTER\"]', 'SELECT', 1),
(126, 29, 'A Foreign Key enforces a link between two tables.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(127, 30, 'Which clause combines rows from two tables based on a related column?', 'short_answer', NULL, 'JOIN', 1),
(128, 30, 'Which constraint guarantees unique values in a column?', 'mcq', '[\"UNIQUE\", \"ORDER BY\", \"LIMIT\", \"OFFSET\"]', 'UNIQUE', 1),
(129, 37, 'Which HTTP method is standard for creating a new resource in a REST API?', 'mcq', '[\"POST\", \"GET\", \"HEAD\", \"OPTIONS\"]', 'POST', 1),
(130, 37, 'Express middleware has access to req, res, and next.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(131, 38, 'Why should parameterized queries (?) be used with MySQL?', 'mcq', '[\"To prevent SQL injection\", \"To disable CSS\", \"To delete tables faster\", \"To bypass authentication\"]', 'To prevent SQL injection', 1),
(132, 38, 'Name the popular Node.js web framework used for REST APIs.', 'short_answer', NULL, 'express', 1),
(133, 39, 'Which CSS layout system is designed for 2-dimensional layouts with both rows and columns?', 'mcq', '[\"CSS Grid\", \"Flexbox\", \"Float\", \"Inline-Block\"]', 'CSS Grid', 2),
(134, 39, 'Every <img> element should include an alt attribute for accessibility and screen readers.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(135, 39, 'Which HTML5 element best represents the primary navigation links of a webpage?', 'mcq', '[\"<nav>\", \"<section>\", \"<aside>\", \"<span>\"]', '<nav>', 2),
(136, 39, 'Which CSS pseudo-class is commonly used to define global CSS custom properties (variables)?', 'short_answer', NULL, ':root', 2),
(137, 39, 'Which element should be used for an interactive action that does not navigate to a new URL?', 'mcq', '[\"<button>\", \"<a>\", \"<div>\", \"<label>\"]', '<button>', 1),
(138, 40, 'In the JavaScript Event Loop, which queue runs before macrotasks like setTimeout?', 'mcq', '[\"Microtask Queue\", \"Render Queue\", \"Disk Queue\", \"Network Queue\"]', 'Microtask Queue', 2),
(139, 40, 'The fetch() API automatically rejects its Promise on HTTP 404 or 500 responses.', 'true_false', '[\"True\", \"False\"]', 'False', 2),
(140, 40, 'Which method executes multiple independent Promises concurrently and resolves when all succeed?', 'mcq', '[\"Promise.all()\", \"Promise.delay()\", \"Promise.sync()\", \"Promise.loop()\"]', 'Promise.all()', 2),
(141, 40, 'What is the term for an inner function that retains access to variables from its outer lexical scope?', 'short_answer', NULL, 'closure', 2),
(142, 40, 'Accessing a let or const variable before its declaration throws which error?', 'mcq', '[\"ReferenceError\", \"SyntaxError\", \"URIError\", \"EvalError\"]', 'ReferenceError', 1),
(143, 41, 'Why should you avoid mutating a React state array directly with .push()?', 'mcq', '[\"React may not detect the reference change and skip re-rendering\", \"JavaScript forbids push on arrays\", \"It deletes the component\", \"It disables CSS styling\"]', 'React may not detect the reference change and skip re-rendering', 2),
(144, 41, 'React Hooks may be called conditionally inside an if statement.', 'true_false', '[\"True\", \"False\"]', 'False', 2),
(145, 41, 'Which React Hook is used to cache the result of an expensive calculation between renders?', 'mcq', '[\"useMemo\", \"useRef\", \"useId\", \"useReducer\"]', 'useMemo', 2),
(146, 41, 'What prefix must every custom React Hook function name start with?', 'short_answer', NULL, 'use', 1),
(147, 41, 'What is the best value to use for the key prop when rendering dynamic lists from a database?', 'mcq', '[\"A unique stable item ID\", \"Math.random()\", \"The current timestamp\", \"The array length\"]', 'A unique stable item ID', 2),
(148, 42, 'What is the average time complexity of checking key membership in a Python dict or set?', 'mcq', '[\"O(1)\", \"O(n)\", \"O(n^2)\", \"O(log n)\"]', 'O(1)', 2),
(149, 42, 'A Python tuple is immutable and cannot have elements appended after creation.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(150, 42, 'Which keyword turns a Python function into a memory-efficient generator?', 'short_answer', NULL, 'yield', 2),
(151, 42, 'Why is the \"with open(...)\" context manager recommended for file I/O in Python?', 'mcq', '[\"It automatically closes the file even if an exception occurs\", \"It encrypts the file automatically\", \"It doubles CPU speed\", \"It converts text to JSON\"]', 'It automatically closes the file even if an exception occurs', 2),
(152, 42, 'Which built-in module creates an isolated Python virtual environment?', 'mcq', '[\"venv\", \"json\", \"math\", \"random\"]', 'venv', 1),
(153, 43, 'What is the recommended minimum touch target size for mobile buttons to prevent mistaps?', 'mcq', '[\"44x44px\", \"12x12px\", \"18x18px\", \"24x24px\"]', '44x44px', 2),
(154, 43, 'Virtualized lists improve mobile performance by rendering only items near the visible viewport.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(155, 43, 'Which navigation pattern is ideal for drilling down from a list screen to a detail screen with back history?', 'mcq', '[\"Stack Navigator\", \"Modal Only\", \"Alert Dialog\", \"Splash Screen\"]', 'Stack Navigator', 2),
(156, 43, 'What technique delays firing a search API call until the user pauses typing for ~300ms?', 'short_answer', NULL, 'debounce', 2),
(157, 43, 'Where should sensitive authentication tokens be stored on a mobile device?', 'mcq', '[\"Secure Keychain / Keystore storage\", \"Plain public text file\", \"Hardcoded in UI components\", \"Console logs\"]', 'Secure Keychain / Keystore storage', 2),
(158, 44, 'What problem occurs when a model achieves very high training accuracy but performs poorly on unseen test data?', 'mcq', '[\"Overfitting\", \"Underfitting\", \"Normalization\", \"Tokenization\"]', 'Overfitting', 2),
(159, 44, 'Accuracy alone is always the best evaluation metric for highly imbalanced classification datasets.', 'true_false', '[\"True\", \"False\"]', 'False', 2),
(160, 44, 'Which metric represents the harmonic mean of Precision and Recall?', 'mcq', '[\"F1 Score\", \"MAE\", \"MSE\", \"R-Squared\"]', 'F1 Score', 2),
(161, 44, 'Which technique randomly disables neurons during training to reduce overfitting in neural networks?', 'short_answer', NULL, 'dropout', 2),
(162, 44, 'Which dataset split should remain completely untouched until final model evaluation?', 'mcq', '[\"Test set\", \"Training set\", \"Augmentation batch\", \"Mini-batch\"]', 'Test set', 1),
(163, 45, 'Which Git command safely undoes a commit that has already been pushed to a shared branch?', 'mcq', '[\"git revert\", \"git reset --hard\", \"git clean -fd\", \"git init\"]', 'git revert', 2),
(164, 45, 'You should avoid rebasing commits that have already been pushed to a shared public branch.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(165, 45, 'Which command temporarily shelves uncommitted local edits so you can switch branches cleanly?', 'short_answer', NULL, 'git stash', 2),
(166, 45, 'In Conventional Commits, which prefix indicates a new user-facing feature?', 'mcq', '[\"feat:\", \"fix:\", \"docs:\", \"chore:\"]', 'feat:', 1),
(167, 45, 'After manually resolving merge conflict markers in a file, what must you run before committing?', 'mcq', '[\"git add\", \"git clone\", \"git tag\", \"git remote\"]', 'git add', 2),
(168, 46, 'Which SQL statement lets you inspect how MySQL plans to execute a query and whether it uses indexes?', 'short_answer', NULL, 'EXPLAIN', 2),
(169, 46, 'In ACID transactions, what does Atomicity guarantee?', 'mcq', '[\"All operations succeed together or roll back completely\", \"Tables are sorted alphabetically\", \"Columns accept NULL values\", \"Queries run without indexes\"]', 'All operations succeed together or roll back completely', 2),
(170, 46, 'Adding too many unnecessary indexes can slow down INSERT and UPDATE operations.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(171, 46, 'Which Foreign Key action automatically deletes child rows when the parent row is deleted?', 'mcq', '[\"ON DELETE CASCADE\", \"ON DELETE IGNORE\", \"ON DELETE UNIQUE\", \"ON DELETE INDEX\"]', 'ON DELETE CASCADE', 2),
(172, 46, 'Which command undoes all changes made inside an uncommitted SQL transaction?', 'short_answer', NULL, 'ROLLBACK', 2),
(173, 47, 'How many parameters must an Express centralized error-handling middleware function accept?', 'mcq', '[\"4 (err, req, res, next)\", \"2 (req, res)\", \"1 (err)\", \"3 (req, res, next)\"]', '4 (err, req, res, next)', 2),
(174, 47, 'Passwords should be hashed with bcrypt before being stored in MySQL.', 'true_false', '[\"True\", \"False\"]', 'True', 1),
(175, 47, 'Which HTTP status code is most appropriate when a POST request successfully creates a new resource?', 'mcq', '[\"201\", \"404\", \"500\", \"304\"]', '201', 2),
(176, 47, 'What does RBAC stand for in backend authorization?', 'mcq', '[\"Role-Based Access Control\", \"Random Byte Array Cache\", \"Remote Backup API Client\", \"Relational Binary Auth Code\"]', 'Role-Based Access Control', 2),
(177, 47, 'Which built-in Express middleware parses incoming JSON request bodies into req.body?', 'short_answer', NULL, 'express.json()', 2);

-- --------------------------------------------------------

--
-- Table structure for table `quizzes`
--

CREATE TABLE `quizzes` (
  `id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `passing_score` int(11) NOT NULL DEFAULT 70 CHECK (`passing_score` between 1 and 100),
  `time_limit_minutes` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `quizzes`
--

INSERT INTO `quizzes` (`id`, `course_id`, `title`, `description`, `passing_score`, `time_limit_minutes`, `created_at`) VALUES
(1, 1, 'HTML5 & CSS3 Mastery Quiz', 'Test your knowledge of semantic HTML tags and CSS styling.', 70, 10, '2026-11-28 23:47:18'),
(2, 2, 'JavaScript Fundamentals Quiz', 'Verify your understanding of variables, functions, and DOM events.', 70, 10, '2026-11-28 23:47:18'),
(3, 1, 'Multiple Choice (MCQ)', 'Which CSS property turns a container into a Flexbox layout?\n\nOption 1: display: block;\nOption 2: display: flex;\nOption 3: position: flex;\n\nOption 4: float: left;', 70, 1, '2026-11-29 00:17:06'),
(4, 1, 'HTML final assesment', 'choose best answer', 70, 1, '2026-11-29 00:19:50'),
(5, 1, 'HTML5 Semantics & Forms Exam', 'Evaluate your understanding of semantic HTML5 elements, accessibility, and native form validation.', 70, 12, '2026-11-29 22:27:18'),
(6, 1, 'CSS Flexbox, Grid & Responsive Final Exam', 'Test your mastery of modern CSS layout engines, responsive breakpoints, and transitions.', 70, 15, '2026-11-29 22:27:18'),
(7, 2, 'Modern ES6+ & Arrays Exam', 'Assess your command of ES6 syntax, closures, and functional array methods.', 70, 12, '2026-11-29 22:27:18'),
(8, 2, 'Async JavaScript & JSON Final Exam', 'Test your knowledge of Promises, async/await, the Event Loop, and JSON handling.', 70, 15, '2026-11-29 22:27:18'),
(9, 3, 'AI & Machine Learning Foundations Exam', 'Test your mastery of ML paradigms, data preprocessing, regression, and clustering.', 70, 15, '2026-11-29 22:27:18'),
(10, 3, 'Neural Networks & Model Evaluation Final Exam', 'Evaluate your understanding of deep learning layers, overfitting, and classification metrics.', 70, 15, '2026-11-29 22:27:18'),
(11, 4, 'Mobile UI & React Native Core Exam', 'Assess your understanding of cross-platform architecture, core components, and mobile Flexbox.', 70, 15, '2026-11-29 22:27:19'),
(12, 4, 'Navigation, Storage & Publishing Final Exam', 'Test your mastery of mobile navigation stacks, secure storage, and store deployment.', 70, 15, '2026-11-29 22:27:19'),
(13, 5, 'React Components, JSX & Props Exam', 'Test your fundamentals of React JSX syntax, component composition, props, and list keys.', 70, 12, '2026-11-29 22:27:19'),
(14, 1, 'HTML5 Semantics & Forms Exam', 'Evaluate your understanding of semantic HTML5 elements, accessibility, and native form validation.', 70, 12, '2026-11-29 22:28:07'),
(15, 1, 'CSS Flexbox, Grid & Responsive Final Exam', 'Test your mastery of modern CSS layout engines, responsive breakpoints, and transitions.', 70, 15, '2026-11-29 22:28:07'),
(16, 2, 'Modern ES6+ & Arrays Exam', 'Assess your command of ES6 syntax, closures, and functional array methods.', 70, 12, '2026-11-29 22:28:07'),
(17, 2, 'Async JavaScript & JSON Final Exam', 'Test your knowledge of Promises, async/await, the Event Loop, and JSON handling.', 70, 15, '2026-11-29 22:28:08'),
(18, 3, 'AI & Machine Learning Foundations Exam', 'Test your mastery of ML paradigms, data preprocessing, regression, and clustering.', 70, 15, '2026-11-29 22:28:08'),
(19, 3, 'Neural Networks & Model Evaluation Final Exam', 'Evaluate your understanding of deep learning layers, overfitting, and classification metrics.', 70, 15, '2026-11-29 22:28:08'),
(20, 4, 'Mobile UI & React Native Core Exam', 'Assess your understanding of cross-platform architecture, core components, and mobile Flexbox.', 70, 15, '2026-11-29 22:28:08'),
(21, 4, 'Navigation, Storage & Publishing Final Exam', 'Test your mastery of mobile navigation stacks, secure storage, and store deployment.', 70, 15, '2026-11-29 22:28:08'),
(22, 5, 'React Components, JSX & Props Exam', 'Test your fundamentals of React JSX syntax, component composition, props, and list keys.', 70, 12, '2026-11-29 22:28:08'),
(23, 5, 'React Components, JSX & Props Exam', 'Test your fundamentals of React JSX syntax, component composition, props, and list keys.', 70, 12, '2026-11-29 22:33:52'),
(24, 5, 'React Hooks, Router & Context Final Exam', 'Evaluate your mastery of useState, useEffect, Context API, and React Router.', 70, 15, '2026-11-29 22:33:52'),
(25, 9, 'Python Fundamentals & Data Structures Exam', 'Test your mastery of Python syntax, indentation, functions, lists, tuples, sets, and dicts.', 70, 12, '2026-11-29 22:33:53'),
(26, 9, 'Python OOP, Files & Tooling Final Exam', 'Evaluate your understanding of classes, exception handling, file context managers, and venv.', 70, 15, '2026-11-29 22:33:53'),
(29, 10, 'Database & SQL Quiz 1', 'Assess your understanding of keys, normalization, and SELECT queries.', 70, 15, '2026-11-30 20:26:45'),
(30, 10, 'Database & SQL Final Exam', 'Comprehensive exam on relational joins, constraints, and MySQL design.', 70, 20, '2026-11-30 20:26:45'),
(35, 16, 'Git & GitHub Midterm Exam', 'Test your knowledge of staging, commits, branches, and remotes.', 70, 15, '2026-11-30 20:30:19'),
(36, 16, 'Git & GitHub Final Assessment', 'Final exam covering branching workflows, .gitignore, and collaboration.', 70, 20, '2026-11-30 20:30:19'),
(37, 18, 'Node.js & Express Quiz 1', 'Test your understanding of Express routing, HTTP methods, and JSON APIs.', 70, 15, '2026-11-30 20:30:19'),
(38, 18, 'Node.js & Backend Final Exam', 'Final exam covering middleware, authentication, and safe SQL queries.', 70, 20, '2026-11-30 20:30:19'),
(39, 1, 'HTML5 & CSS3 Comprehensive Mastery Exam', 'Advanced exam covering semantic markup, accessibility, Flexbox, Grid, and responsive CSS.', 75, 25, '2026-11-30 21:21:02'),
(40, 2, 'JavaScript Comprehensive Mastery Exam', 'Advanced exam on closures, scope, the event loop, Promises, and async/await.', 75, 25, '2026-11-30 21:21:02'),
(41, 4, 'React.js Comprehensive Mastery Exam', 'Advanced exam on hooks rules, state immutability, list keys, Context API, and memoization.', 75, 25, '2026-11-30 21:21:02'),
(42, 9, 'Python Comprehensive Mastery Exam', 'Advanced exam covering data structures, Big-O lookups, generators, OOP, and context managers.', 75, 25, '2026-11-30 21:21:02'),
(43, 4, 'Mobile App Comprehensive Mastery Exam', 'Advanced exam on mobile UX ergonomics, navigation, offline caching, and list virtualization.', 75, 25, '2026-11-30 21:21:02'),
(44, 3, 'AI & Machine Learning Mastery Exam', 'Advanced exam on train/val/test splits, bias-variance tradeoff, regularization, and F1 metrics.', 75, 25, '2026-11-30 21:21:02'),
(45, 16, 'Git & GitHub Comprehensive Mastery Exam', 'Advanced exam covering merge vs. rebase, conflict resolution, git revert, and PR workflows.', 75, 25, '2026-11-30 21:21:02'),
(46, 10, 'Database & SQL Comprehensive Mastery Exam', 'Advanced exam on B-Tree indexes, EXPLAIN plans, ACID transactions, and normalization.', 75, 25, '2026-11-30 21:21:02'),
(47, 18, 'Node.js & Backend Comprehensive Mastery Exam', 'Advanced exam on Express middleware, JWT authentication, RBAC, and SQL injection defense.', 75, 25, '2026-11-30 21:21:02');

-- --------------------------------------------------------

--
-- Table structure for table `quiz_answers`
--

CREATE TABLE `quiz_answers` (
  `id` int(11) NOT NULL,
  `attempt_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `selected_answer` varchar(255) DEFAULT NULL,
  `is_correct` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `quiz_answers`
--

INSERT INTO `quiz_answers` (`id`, `attempt_id`, `question_id`, `selected_answer`, `is_correct`) VALUES
(1, 1, 1, '<h1>', 1),
(2, 1, 2, 'True', 1),
(3, 1, 3, 'color', 1),
(4, 2, 1, '<h1>', 1),
(5, 2, 2, 'True', 1),
(6, 2, 3, 'color', 1),
(7, 3, 7, 'Option 1: display: block;', 0),
(8, 4, 7, 'Option 2: display: flex;', 1),
(9, 5, 7, 'Option 2: display: flex;', 1),
(10, 6, 4, 'const', 1),
(11, 6, 5, 'True', 1),
(12, 6, 6, 'event', 0),
(13, 7, 1, '<h1>', 1),
(14, 7, 2, 'True', 1),
(15, 7, 3, 'color', 1),
(16, 8, 4, 'const', 1),
(17, 8, 5, 'True', 1),
(18, 8, 6, 'addEventListener', 1),
(19, 9, 7, 'Option 2: display: flex;', 1),
(20, 10, 8, 'option 1 . HTML', 1),
(21, 11, 53, NULL, 0),
(22, 11, 54, NULL, 0),
(23, 11, 55, NULL, 0),
(24, 11, 56, NULL, 0),
(25, 11, 57, '1', 1);

-- --------------------------------------------------------

--
-- Table structure for table `quiz_attempts`
--

CREATE TABLE `quiz_attempts` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `quiz_id` int(11) NOT NULL,
  `score` decimal(5,2) NOT NULL,
  `passed` tinyint(1) NOT NULL DEFAULT 0,
  `started_at` datetime DEFAULT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `quiz_attempts`
--

INSERT INTO `quiz_attempts` (`id`, `user_id`, `quiz_id`, `score`, `passed`, `started_at`, `submitted_at`) VALUES
(1, 3, 1, 100.00, 1, '2026-11-28 23:51:43', '2026-11-28 23:51:43'),
(2, 2, 1, 100.00, 1, '2026-11-29 00:12:20', '2026-11-29 00:13:11'),
(3, 2, 4, 0.00, 0, '2026-11-29 00:22:40', '2026-11-29 00:22:56'),
(4, 2, 4, 100.00, 1, '2026-11-29 00:23:01', '2026-11-29 00:23:06'),
(5, 2, 4, 100.00, 1, '2026-11-29 00:23:31', '2026-11-29 00:23:39'),
(6, 2, 2, 66.67, 0, '2026-11-29 00:24:33', '2026-11-29 00:25:16'),
(7, 3, 1, 100.00, 1, '2026-11-29 00:32:06', '2026-11-29 00:32:40'),
(8, 3, 2, 100.00, 1, '2026-11-29 00:52:31', '2026-11-29 00:53:25'),
(9, 3, 4, 100.00, 1, '2026-11-29 00:57:57', '2026-11-29 00:58:06'),
(10, 3, 3, 100.00, 1, '2026-11-29 01:03:38', '2026-11-29 01:03:45'),
(11, 3, 14, 20.00, 0, '2026-12-01 01:01:19', '2026-12-01 01:01:32');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `name` enum('admin','instructor','student') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`) VALUES
(1, 'admin'),
(2, 'instructor'),
(3, 'student');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `full_name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expires` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `role_id`, `full_name`, `email`, `password_hash`, `avatar_url`, `bio`, `is_active`, `reset_token`, `reset_token_expires`, `created_at`, `updated_at`) VALUES
(1, 3, 'Abeje Zemen', 'abeje@test.com', '$2b$10$NYbad4GdnB1nm02X2RWmge6V2Jb33gOF6AStLYh0Sbvsjhk9JHUui', NULL, 'At Bahir Dar University , 3rd year IT student building AB Education and I am Full-stack Developer', 1, NULL, NULL, '2026-11-27 22:29:40', '2026-12-02 20:58:27'),
(2, 2, 'Yirdaw Alemu', 'yirdawarega4@gmail.com', '$2b$10$1M8Ch2Ho8CdV/b09ASaVMuBh5FWTkAlC46purvQJDFfkEPgfPAHFC', NULL, NULL, 1, NULL, NULL, '2026-11-28 01:13:22', '2026-12-02 01:56:04'),
(3, 3, 'Abeje Zemene', 'abejezemene16@gmail.com', '$2b$10$RKgQJLEUwURs8qWgpePyeuK/7I735cUi5Q.ccDO/iG4EtkpIKW8uW', 'https://res.cloudinary.com/ythozwkj/image/upload/v1796088335/ab-education/avatars/iammg8zlpcxdpto5gkdc.jpg', NULL, 1, NULL, NULL, '2026-11-28 01:15:06', '2026-12-01 01:25:41'),
(4, 1, 'Prof.Yonase Zemene', 'admin@abeducation.com', '$2b$10$KoHuRSPgmmymV7J4BxaaxuVFCxz4FFeS.jGkb/sjQm3talGv.3OG.', 'https://res.cloudinary.com/ythozwkj/image/upload/v1796088447/ab-education/avatars/vtp2wyt45q6wawajoxtm.jpg', NULL, 1, NULL, NULL, '2026-11-28 01:39:42', '2026-12-01 01:27:33'),
(5, 2, 'Abirham Derso ayele', 'ab234@gmail.com', '$2b$10$88ZNeVcwTPMP11lueWkAteevoZccTjs6eXYAnh5gPN1CHZoBtmHx.', NULL, NULL, 1, NULL, NULL, '2026-11-30 20:56:24', '2026-12-02 22:40:26'),
(6, 3, 'Fikadu', 'fekadufekar430@gmail.com', '$2b$10$wOTUePGVw7gF7cbsbOpaZOegzFIofH4T.WJ807URr5v3PB4947Qd2', NULL, NULL, 1, NULL, NULL, '2026-12-02 20:45:48', '2026-12-03 05:29:10'),
(7, 3, 'Surafel Abdissa', 'sura234@gmail.com', '$2b$10$wohJ.daaZDm78MAxItISweZW6v/ItScq6OteM1G6JR4To1SBS.5tS', NULL, NULL, 1, NULL, NULL, '2026-12-02 22:15:39', '2026-12-03 05:28:44');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `certificates`
--
ALTER TABLE `certificates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `certificate_code` (`certificate_code`),
  ADD UNIQUE KEY `uq_user_course_cert` (`user_id`,`course_id`),
  ADD KEY `course_id` (`course_id`),
  ADD KEY `idx_cert_code` (`certificate_code`);

--
-- Indexes for table `content_reports`
--
ALTER TABLE `content_reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reported_by` (`reported_by`),
  ADD KEY `idx_reports_status` (`status`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_courses_category` (`category_id`),
  ADD KEY `idx_courses_instructor` (`instructor_id`),
  ADD KEY `idx_courses_status` (`status`);

--
-- Indexes for table `course_modules`
--
ALTER TABLE `course_modules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_modules_course` (`course_id`,`order_index`);

--
-- Indexes for table `course_reviews`
--
ALTER TABLE `course_reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_course_review` (`user_id`,`course_id`),
  ADD KEY `course_id` (`course_id`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_enrollment` (`user_id`,`course_id`),
  ADD KEY `course_id` (`course_id`);

--
-- Indexes for table `exercises`
--
ALTER TABLE `exercises`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_id` (`course_id`),
  ADD KEY `lesson_id` (`lesson_id`);

--
-- Indexes for table `exercise_submissions`
--
ALTER TABLE `exercise_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `exercise_id` (`exercise_id`),
  ADD KEY `idx_sub_user_ex` (`user_id`,`exercise_id`);

--
-- Indexes for table `lessons`
--
ALTER TABLE `lessons`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_lessons_module` (`module_id`,`order_index`);

--
-- Indexes for table `lesson_materials`
--
ALTER TABLE `lesson_materials`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lesson_id` (`lesson_id`);

--
-- Indexes for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_lesson_progress` (`user_id`,`lesson_id`),
  ADD KEY `lesson_id` (`lesson_id`),
  ADD KEY `idx_progress_user_last` (`user_id`,`last_accessed_at`);

--
-- Indexes for table `questions`
--
ALTER TABLE `questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `quiz_id` (`quiz_id`);

--
-- Indexes for table `quizzes`
--
ALTER TABLE `quizzes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `course_id` (`course_id`);

--
-- Indexes for table `quiz_answers`
--
ALTER TABLE `quiz_answers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `attempt_id` (`attempt_id`),
  ADD KEY `question_id` (`question_id`);

--
-- Indexes for table `quiz_attempts`
--
ALTER TABLE `quiz_attempts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `quiz_id` (`quiz_id`),
  ADD KEY `idx_attempts_user_quiz` (`user_id`,`quiz_id`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_role` (`role_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `certificates`
--
ALTER TABLE `certificates`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `content_reports`
--
ALTER TABLE `content_reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `course_modules`
--
ALTER TABLE `course_modules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=56;

--
-- AUTO_INCREMENT for table `course_reviews`
--
ALTER TABLE `course_reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `exercises`
--
ALTER TABLE `exercises`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT for table `exercise_submissions`
--
ALTER TABLE `exercise_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `lessons`
--
ALTER TABLE `lessons`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=99;

--
-- AUTO_INCREMENT for table `lesson_materials`
--
ALTER TABLE `lesson_materials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `questions`
--
ALTER TABLE `questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=178;

--
-- AUTO_INCREMENT for table `quizzes`
--
ALTER TABLE `quizzes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=48;

--
-- AUTO_INCREMENT for table `quiz_answers`
--
ALTER TABLE `quiz_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `quiz_attempts`
--
ALTER TABLE `quiz_attempts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `certificates`
--
ALTER TABLE `certificates`
  ADD CONSTRAINT `certificates_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `certificates_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `content_reports`
--
ALTER TABLE `content_reports`
  ADD CONSTRAINT `content_reports_ibfk_1` FOREIGN KEY (`reported_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `courses`
--
ALTER TABLE `courses`
  ADD CONSTRAINT `courses_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  ADD CONSTRAINT `courses_ibfk_2` FOREIGN KEY (`instructor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `course_modules`
--
ALTER TABLE `course_modules`
  ADD CONSTRAINT `course_modules_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `course_reviews`
--
ALTER TABLE `course_reviews`
  ADD CONSTRAINT `course_reviews_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `course_reviews_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD CONSTRAINT `enrollments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `enrollments_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `exercises`
--
ALTER TABLE `exercises`
  ADD CONSTRAINT `exercises_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `exercises_ibfk_2` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `exercise_submissions`
--
ALTER TABLE `exercise_submissions`
  ADD CONSTRAINT `exercise_submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `exercise_submissions_ibfk_2` FOREIGN KEY (`exercise_id`) REFERENCES `exercises` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lessons`
--
ALTER TABLE `lessons`
  ADD CONSTRAINT `lessons_ibfk_1` FOREIGN KEY (`module_id`) REFERENCES `course_modules` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lesson_materials`
--
ALTER TABLE `lesson_materials`
  ADD CONSTRAINT `lesson_materials_ibfk_1` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  ADD CONSTRAINT `lesson_progress_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `lesson_progress_ibfk_2` FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `questions`
--
ALTER TABLE `questions`
  ADD CONSTRAINT `questions_ibfk_1` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `quizzes`
--
ALTER TABLE `quizzes`
  ADD CONSTRAINT `quizzes_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `quiz_answers`
--
ALTER TABLE `quiz_answers`
  ADD CONSTRAINT `quiz_answers_ibfk_1` FOREIGN KEY (`attempt_id`) REFERENCES `quiz_attempts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `quiz_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `quiz_attempts`
--
ALTER TABLE `quiz_attempts`
  ADD CONSTRAINT `quiz_attempts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `quiz_attempts_ibfk_2` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
