-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 29, 2026 at 12:43 PM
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
(3, 'React & Frontend', 'react-frontend', 'Create dynamic single-page web applications', '2026-11-28 06:07:41'),
(4, 'Node.js & Backend', 'nodejs-backend', 'Build scalable REST APIs and server architectures', '2026-11-28 06:07:41'),
(5, 'Databases & SQL', 'databases-sql', 'Design and query relational databases with MySQL', '2026-11-28 06:07:41'),
(7, 'Git & GitHub', 'git-github', 'Master version control, branching, pull requests, and collaborative software workflows.', '2026-11-29 10:59:19');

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
(1, 1, 2, 'Modern HTML5 & CSS3 Mastery', 'modern-html5-css3-mastery', 'Learn to build responsive websites from scratch using Flexbox, Grid, and semantic HTML5.', 'Build 5 real-world responsive layouts', NULL, 'Beginner', '6 hours', 'published', '2026-11-28 06:51:23', '2026-11-28 06:51:23'),
(2, 2, 2, 'JavaScript Basics', 'javascript-basics', 'This course is created for first 2019 batch  summer bootcamp students.', 'Understand basic concept of Javascript.', NULL, 'Advanced', '4 hours', 'published', '2026-11-28 08:10:38', '2026-11-29 10:46:42');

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
(3, 2, 'Functions & DOM Interactivity', 2, '2026-11-28 22:30:40');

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
(3, 3, 2, '2026-11-28 08:31:32');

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
(5, 2, 5, 'Interactive DOM Button Challenge', '1. Add a <button> element in index.html.\n2. Attach an event listener using addEventListener in script.js.\n3. Log \"Button ready\" to the console.', 'combined', '<h2 id=\"title\">DOM Practice</h2>\n<!-- Add your button below -->\n', 'button { background-color: #2563EB; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; }', '// Use addEventListener and log \"Button ready\"\n', '[{\"type\":\"html_tag\",\"value\":\"button\",\"message\":\"Add a <button> element in index.html\"},{\"type\":\"js_contains\",\"value\":\"addEventListener\",\"message\":\"Use addEventListener in script.js\"},{\"type\":\"console_output\",\"value\":\"Button ready\",\"message\":\"Log Button ready to the console\"}]', '2026-11-28 22:30:41');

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
(25, 2, 3, '<button>Sample button</button>', 'button {\n  background-color: #2563EB;\n}', 'console.log(\"AB Education Ready\");', 'passed', '[{\"rule_index\":1,\"type\":\"html_tag\",\"expected\":\"button\",\"message\":\"Add a <button> element in index.html\",\"passed\":true},{\"rule_index\":2,\"type\":\"css_property\",\"expected\":\"background-color\",\"message\":\"Use background-color in styles.css\",\"passed\":true},{\"rule_index\":3,\"type\":\"console_output\",\"expected\":\"AB Education Ready\",\"message\":\"Log \\\"AB Education Ready\\\" in script.js\",\"passed\":true}]', '2026-11-29 00:08:21');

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
(1, 1, 'Introduction to Semantic HTML', 'Semantic HTML tags like <header>, <main>, <article>, and <footer> give meaning to your web page structure and improve accessibility.', '<header>\n  <h1>Welcome to AB Education</h1>\n</header>', 'h1 { color: #2563EB; }', NULL, 1, '2026-11-28 07:11:17', '2026-11-28 07:11:17'),
(2, 2, 'Variables, Data Types & Console Output', 'JavaScript uses let and const to store data in variables.\n\n- Use const for values that should not be reassigned.\n- Use let for values that change over time.\n- Use console.log() to inspect values and debug your code.\n\nTry changing the values in script.js and click Run Code to see the output in the Console below!', '<h2>JavaScript Variables</h2>\n<p>Check the Console panel below after clicking <strong>Run Code</strong>.</p>', 'h2 { color: #2563EB; }\np { color: #475569; }', 'const platform = \"AB Education\";\nlet score = 100;\n\nconsole.log(\"Welcome to\", platform);\nconsole.log(\"Initial Score:\", score);\n\nscore = score + 25;\nconsole.log(\"Updated Score:\", score);', 1, '2026-11-28 22:30:40', '2026-11-28 22:30:40'),
(3, 2, 'Conditionals (if/else) & Loops', 'Control flow lets your program make decisions and repeat tasks.\n\n1. if / else statements run different code blocks based on a condition.\n2. for loops repeat an action a specific number of times.\n\nExperiment with the score value in script.js and click Run Code.', '<h2>Control Flow Practice</h2>\n<p>Edit the score variable in <code>script.js</code> and observe the console output.</p>', 'h2 { color: #0f172a; }', 'const score = 85;\n\nif (score >= 70) {\n  console.log(\"Result: Passed!\");\n} else {\n  console.log(\"Result: Keep practicing!\");\n}\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(\"Loop step:\", i);\n}', 2, '2026-11-28 22:30:40', '2026-11-28 22:30:40'),
(4, 3, 'Functions & Arrow Functions (ES6)', 'Functions are reusable blocks of code that perform a specific task.\n\nYou can write traditional function declarations or modern ES6 arrow functions (=>). Functions accept parameters and return computed results.', '<h2>JavaScript Functions</h2>\n<p>Run the code to see function return values in the Console.</p>', 'h2 { color: #2563EB; }', 'function greet(studentName) {\n  return \"Hello, \" + studentName + \"! Ready to code?\";\n}\n\nconst multiply = (a, b) => a * b;\n\nconsole.log(greet(\"Abeje\"));\nconsole.log(\"6 x 7 =\", multiply(6, 7));', 1, '2026-11-28 22:30:40', '2026-11-28 22:30:40'),
(5, 3, 'DOM Manipulation & Event Listeners', 'The Document Object Model (DOM) allows JavaScript to dynamically update HTML elements and respond to user interactions like clicks.\n\nUse document.getElementById() to select an element and addEventListener(\"click\", ...) to react when the user clicks it.', '<div class=\"card\">\n  <h2 id=\"heading\">Click the button below</h2>\n  <button id=\"actionBtn\">Click Me</button>\n</div>', '.card { padding: 18px; border: 1px solid #cbd5e1; border-radius: 12px; }\nbutton { background-color: #2563EB; color: white; border: none; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: 600; }', 'const btn = document.getElementById(\"actionBtn\");\nconst heading = document.getElementById(\"heading\");\nlet clicks = 0;\n\nbtn.addEventListener(\"click\", () => {\n  clicks++;\n  heading.textContent = \"Button clicked \" + clicks + \" time(s)!\";\n  console.log(\"Total clicks:\", clicks);\n});', 2, '2026-11-28 22:30:40', '2026-11-28 22:30:40');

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
(2, 5, 'MDN Introduction to DOM Events', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events', 'link', '2026-11-28 22:30:41');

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
(4, 3, 3, 1, '2026-11-29 03:27:44', '2026-11-29 00:27:44');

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
(8, 3, 'which one is correct about hyper text markup language?', 'mcq', '[\"option 1 . THF\",\"option 1 . HTML\",\"option 1 . HHTM\",\"option 1 . MHTY\"]', 'option 1 . HTML', 1);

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
(4, 1, 'HTML final assesment', 'choose best answer', 70, 1, '2026-11-29 00:19:50');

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
(20, 10, 8, 'option 1 . HTML', 1);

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
(10, 3, 3, 100.00, 1, '2026-11-29 01:03:38', '2026-11-29 01:03:45');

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
(1, 3, 'Abeje Zemen', 'abeje@test.com', '$2b$10$NYbad4GdnB1nm02X2RWmge6V2Jb33gOF6AStLYh0Sbvsjhk9JHUui', NULL, 'At Bahir Dar University , 3rd year IT student building AB Education and I am Full-stack Developer', 1, NULL, NULL, '2026-11-27 22:29:40', '2026-11-28 01:31:37'),
(2, 2, 'Yirdaw Alemu', 'yirdawarega4@gmail.com', '$2b$10$1M8Ch2Ho8CdV/b09ASaVMuBh5FWTkAlC46purvQJDFfkEPgfPAHFC', NULL, NULL, 1, NULL, NULL, '2026-11-28 01:13:22', '2026-11-28 01:13:22'),
(3, 3, 'Abeje Zemene', 'abejezemene16@gmail.com', '$2b$10$RKgQJLEUwURs8qWgpePyeuK/7I735cUi5Q.ccDO/iG4EtkpIKW8uW', NULL, NULL, 1, NULL, NULL, '2026-11-28 01:15:06', '2026-11-29 10:47:38'),
(4, 1, 'Prof.Yonase Zemene', 'admin@abeducation.com', '$2b$10$KoHuRSPgmmymV7J4BxaaxuVFCxz4FFeS.jGkb/sjQm3talGv.3OG.', NULL, NULL, 1, NULL, NULL, '2026-11-28 01:39:42', '2026-11-28 01:43:53');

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `course_modules`
--
ALTER TABLE `course_modules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `course_reviews`
--
ALTER TABLE `course_reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `exercises`
--
ALTER TABLE `exercises`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `exercise_submissions`
--
ALTER TABLE `exercise_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `lessons`
--
ALTER TABLE `lessons`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `lesson_materials`
--
ALTER TABLE `lesson_materials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `lesson_progress`
--
ALTER TABLE `lesson_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `questions`
--
ALTER TABLE `questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `quizzes`
--
ALTER TABLE `quizzes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `quiz_answers`
--
ALTER TABLE `quiz_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `quiz_attempts`
--
ALTER TABLE `quiz_attempts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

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
