const dns = require('dns');
const pool = require('../config/db');

// Windows / ISP ላይ Node.js native fetch በ IPv6 እንዳይዘገይ
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

// In-memory performance & health caches
const CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;
const MODEL_CACHE_TTL_MS = 30 * 60 * 1000;
const MODEL_COOLDOWN_MS = 3 * 60 * 1000;

let catalogCache = { text: '', updatedAt: 0 };
let discoveredModelsCache = { models: [], updatedAt: 0 };
let lastWorkingModel = '';
const modelCooldownUntil = new Map();

const RETIRED_OR_NON_CHAT_REGEX =
  /(embedding|imagen|veo|tts|audio|image|robotics|computer-use|aqa|bisection|gemini-1\.|gemini-2\.0)/i;

const markModelUnhealthy = (model, status) => {
  const duration = status === 404 ? 30 * 60 * 1000 : MODEL_COOLDOWN_MS;
  modelCooldownUntil.set(model, Date.now() + duration);
  if (lastWorkingModel === model) lastWorkingModel = '';
};

const isModelCoolingDown = (model) => {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
};

// Score models based on desired performance tier ('auto' | 'fast' | 'balanced' | 'deep')
const scoreModelForTier = (name, tier = 'auto') => {
  const lower = name.toLowerCase();
  const verMatch = lower.match(/gemini-(\d+(?:\.\d+)?)/);
  const ver = verMatch ? parseFloat(verMatch[1]) : 2.5;
  const isLite = lower.includes('flash-lite') || lower.includes('lite');
  const isFlash = lower.includes('flash');
  const isPro = lower.includes('pro');
  const isPreview = lower.includes('preview') || lower.includes('exp');

  if (tier === 'fast') {
    let s = isLite ? 300 : isFlash ? 200 : 80;
    if (isPreview) s -= 25;
    return s + Math.round(ver * 10);
  }

  if (tier === 'deep') {
    // Prefer capable Flash/Pro models without getting stuck on slow preview-only models
    let s = isFlash && !isLite ? 260 : isPro ? 240 : 180;
    if (isPreview) s -= 15;
    return s + Math.round(ver * 18);
  }

  // 'auto' / 'balanced': favor fast, reliable, low-congestion Flash/Lite models
  let s = isLite ? 235 : isFlash ? 215 : 100;
  if (isPreview) s -= 15;
  return s + Math.round(ver * 12);
};

// Dynamically discover currently active Gemini models for this API key
const discoverActiveModels = async (apiKey) => {
  const now = Date.now();
  if (
    discoveredModelsCache.models.length > 0 &&
    now - discoveredModelsCache.updatedAt < MODEL_CACHE_TTL_MS
  ) {
    return discoveredModelsCache.models;
  }

  const fallbackModels = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const resp = await fetch(`${GEMINI_BASE_URL}?key=${encodeURIComponent(apiKey)}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (resp.ok) {
      const data = await resp.json().catch(() => ({}));
      const liveModels = (data.models || [])
        .filter(
          (m) =>
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes('generateContent')
        )
        .map((m) => String(m.name || '').replace(/^models\//, ''))
        .filter((name) => name.startsWith('gemini-') && !RETIRED_OR_NON_CHAT_REGEX.test(name));

      if (liveModels.length > 0) {
        discoveredModelsCache = { models: [...new Set(liveModels)], updatedAt: now };
        console.log('[AI] Discovered active Gemini models:', discoveredModelsCache.models.join(', '));
        return discoveredModelsCache.models;
      }
    }
  } catch (err) {
    console.warn('[AI] Model discovery skipped:', err.message);
  }

  return fallbackModels;
};

// Order candidates so healthy + last-working models are tried first
const getOrderedModelCandidates = async (apiKey, modelPreference = 'auto') => {
  const activeModels = await discoverActiveModels(apiKey);
  const pref = String(modelPreference || 'auto').trim();

  const isTier = ['auto', 'fast', 'balanced', 'deep'].includes(pref);
  const tier = isTier ? pref : 'auto';
  const explicitModel = !isTier && activeModels.includes(pref) ? pref : '';

  const envModel = String(process.env.GEMINI_MODEL || '')
    .replace(/^models\//, '')
    .trim();
  const safeEnvModel =
    envModel && !RETIRED_OR_NON_CHAT_REGEX.test(envModel) ? envModel : '';

  const sortedByTier = [...activeModels].sort(
    (a, b) => scoreModelForTier(b, tier) - scoreModelForTier(a, tier)
  );

  const prioritized = [
    explicitModel,
    tier === 'auto' ? lastWorkingModel : '',
    safeEnvModel,
    ...sortedByTier,
  ].filter(Boolean);

  const uniqueList = [...new Set(prioritized)];

  const healthy = uniqueList.filter((m) => !isModelCoolingDown(m));
  const cooling = uniqueList.filter((m) => isModelCoolingDown(m));

  return [...healthy, ...cooling].slice(0, 6);
};

// Strict language detector — English prompts stay 100% English; Amharic prompts stay Amharic
const detectResponseLanguage = (userMessage) => {
  const text = String(userMessage || '');
  const hasEthiopic = /[\u1200-\u137F]/.test(text);
  const asksAmharic =
    /\b(in\s+amharic|amharic\s+please|speak\s+amharic|reply\s+in\s+amharic|answer\s+in\s+amharic|translate\s+to\s+amharic|be\s*amharic|bamharic|bamarigna|amarigna)\b|በአማርኛ|አማርኛ/i.test(
      text
    );
  const asksEnglish =
    /\b(in\s+english|english\s+please|speak\s+english|reply\s+in\s+english|answer\s+in\s+english|translate\s+to\s+english|english\s+only|be\s*english)\b|በእንግሊዝኛ|እንግሊዝኛ/i.test(
      text
    );

  if (asksEnglish && !asksAmharic) return 'english';
  if (asksAmharic) return 'amharic';
  if (hasEthiopic) return 'amharic';
  return 'english';
};

// Normalize conversation history so roles always alternate cleanly (user -> model -> user)
const normalizeHistory = (history = []) => {
  if (!Array.isArray(history)) return [];
  const cleaned = [];

  for (const item of history.slice(-10)) {
    const text = String(item?.text || '').trim();
    if (!text) continue;
    const role = item.role === 'assistant' || item.role === 'model' ? 'model' : 'user';

    if (cleaned.length === 0 && role === 'model') continue;

    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += `\n${text}`;
    } else {
      cleaned.push({ role, parts: [{ text: text.slice(0, 2000) }] });
    }
  }

  return cleaned;
};

// Build multimodal Gemini user parts (text + uploaded images/PDFs/code files)
const buildUserParts = (userMessage, attachments = []) => {
  const parts = [];
  let textBody = String(userMessage || '').trim().slice(0, 4000);

  if (Array.isArray(attachments) && attachments.length > 0) {
    const safeList = attachments.slice(0, 3);
    for (const att of safeList) {
      if (!att) continue;
      const mimeType = String(att.mimeType || '').toLowerCase();
      const name = String(att.name || 'attachment').slice(0, 120);

      if ((mimeType.startsWith('image/') || mimeType === 'application/pdf') && att.data) {
        parts.push({
          inline_data: {
            mime_type: mimeType,
            data: String(att.data),
          },
        });
      } else if (att.textContent) {
        textBody += `\n\n--- Attached File: ${name} ---\n${String(att.textContent).slice(0, 8000)}`;
      }
    }
  }

  parts.unshift({
    text: textBody || 'Please analyze the attached file(s) and explain clearly.',
  });

  return parts;
};

// Build generationConfig with bounded thinking for Deep mode so it never times out
const buildGenerationConfig = (
  model,
  { temperature, maxOutputTokens, expectJson = false, thinkingMode = 'zero' }
) => {
  const config = {
    temperature,
    maxOutputTokens,
  };
  if (expectJson) {
    config.responseMimeType = 'application/json';
  }
  if (/^gemini-(2\.5|3)/i.test(String(model))) {
    if (thinkingMode === 'zero') {
      config.thinkingConfig = { thinkingBudget: 0 };
    } else if (thinkingMode === 'bounded') {
      config.thinkingConfig = { thinkingBudget: 2048 };
    }
  }
  return config;
};

// Live AB Education Full Course Catalog Knowledge Base (Read directly from MySQL + Cached)
const getPlatformCatalogContext = async () => {
  const now = Date.now();
  if (catalogCache.text && now - catalogCache.updatedAt < CATALOG_CACHE_TTL_MS) {
    return catalogCache.text;
  }

  try {
    const [[courses], [modules], [lessons]] = await Promise.all([
      pool.query(`
        SELECT
          c.id,
          c.title,
          c.difficulty,
          c.estimated_duration,
          c.description,
          cat.name AS category_name,
          u.full_name AS instructor_name,
          (SELECT COUNT(*) FROM exercises ex WHERE ex.course_id = c.id) AS exercise_count,
          (SELECT COUNT(*) FROM quizzes q WHERE q.course_id = c.id) AS quiz_count
        FROM courses c
        JOIN categories cat ON c.category_id = cat.id
        JOIN users u ON c.instructor_id = u.id
        WHERE c.status = 'published'
        ORDER BY c.id ASC
      `),
      pool.query(`
        SELECT id, course_id, title, order_index
        FROM course_modules
        ORDER BY course_id ASC, order_index ASC
      `),
      pool.query(`
        SELECT l.id, l.module_id, l.title, l.order_index
        FROM lessons l
        ORDER BY l.module_id ASC, l.order_index ASC
      `),
    ]);

    const lessonsByModule = new Map();
    lessons.forEach((l) => {
      if (!lessonsByModule.has(l.module_id)) lessonsByModule.set(l.module_id, []);
      lessonsByModule.get(l.module_id).push(l.title);
    });

    const modulesByCourse = new Map();
    modules.forEach((m) => {
      if (!modulesByCourse.has(m.course_id)) modulesByCourse.set(m.course_id, []);
      modulesByCourse.get(m.course_id).push({
        title: m.title,
        lessons: lessonsByModule.get(m.id) || [],
      });
    });

    const courseLines = courses.map((c) => {
      const courseMods = modulesByCourse.get(c.id) || [];
      const totalLessons = courseMods.reduce((sum, m) => sum + m.lessons.length, 0);
      const moduleOutline = courseMods
        .map((m) => `${m.title} (${m.lessons.join(', ')})`)
        .join(' | ');

      return [
        `• [ID:${c.id}] ${c.title} | Category: ${c.category_name} | Level: ${c.difficulty} | Duration: ${c.estimated_duration || 'Self-paced'} | Instructor: ${c.instructor_name} | ${totalLessons} Lessons, ${Number(c.exercise_count) || 0} Coding Labs, ${Number(c.quiz_count) || 0} Exams`,
        `  Summary: ${String(c.description || '').slice(0, 220)}`,
        moduleOutline ? `  Curriculum: ${moduleOutline.slice(0, 500)}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    });

    const catalogText = [
      'AB EDUCATION PLATFORM OVERVIEW:',
      '- Platform Features: Interactive structured lessons, Live Browser Code Sandbox (HTML/CSS/JS + Console), Auto-Graded Coding Exercises, Timed Quizzes & Exams, and QR-Verified Printable Graduation Certificates (unlocked at 100% lessons completed + all course exams passed).',
      `- Published Courses (${courses.length} total):`,
      courseLines.join('\n'),
    ].join('\n');

    catalogCache = { text: catalogText, updatedAt: now };
    return catalogText;
  } catch (error) {
    console.error('Failed to build AI platform catalog context:', error.message);
    return '';
  }
};

// Fetch live student profile from MySQL for personalized mentoring
const getStudentProfileContext = async (userId, fullName) => {
  const [[enrollRows], [quizRows], [subRows], [certRows]] = await Promise.all([
    pool.query(
      `
      SELECT
        c.id,
        c.title,
        c.difficulty,
        (SELECT COUNT(*)
         FROM lessons l
         JOIN course_modules m ON l.module_id = m.id
         WHERE m.course_id = c.id) AS total_lessons,
        (SELECT COUNT(*)
         FROM lesson_progress lp
         JOIN lessons l ON lp.lesson_id = l.id
         JOIN course_modules m ON l.module_id = m.id
         WHERE lp.user_id = e.user_id AND m.course_id = c.id AND lp.is_completed = 1) AS completed_lessons
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.user_id = ?
      ORDER BY e.enrolled_at DESC
      LIMIT 12
      `,
      [userId]
    ),
    pool.query(
      `
      SELECT q.title AS quiz_title, c.title AS course_title, qa.score, qa.passed
      FROM quiz_attempts qa
      JOIN quizzes q ON qa.quiz_id = q.id
      JOIN courses c ON q.course_id = c.id
      WHERE qa.user_id = ?
      ORDER BY qa.submitted_at DESC
      LIMIT 10
      `,
      [userId]
    ),
    pool.query(
      `
      SELECT ex.title AS exercise_title, c.title AS course_title, es.status
      FROM exercise_submissions es
      JOIN exercises ex ON es.exercise_id = ex.id
      JOIN courses c ON ex.course_id = c.id
      WHERE es.user_id = ?
      ORDER BY es.submitted_at DESC
      LIMIT 10
      `,
      [userId]
    ),
    pool.query(
      `
      SELECT cert.certificate_code, c.title AS course_title
      FROM certificates cert
      JOIN courses c ON cert.course_id = c.id
      WHERE cert.user_id = ?
      `,
      [userId]
    ),
  ]);

  const enrollmentSummary =
    enrollRows.length > 0
      ? enrollRows
          .map((r) => {
            const total = Number(r.total_lessons) || 0;
            const done = Number(r.completed_lessons) || 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return `- ${r.title} (${r.difficulty}): ${pct}% (${done}/${total} lessons)`;
          })
          .join('\n')
      : 'Not enrolled in any courses yet.';

  const quizSummary =
    quizRows.length > 0
      ? quizRows
          .map(
            (q) =>
              `- ${q.quiz_title} [${q.course_title}]: ${q.score}% (${q.passed ? 'Passed' : 'Failed'})`
          )
          .join('\n')
      : 'No quiz attempts yet.';

  const labSummary =
    subRows.length > 0
      ? subRows
          .map((s) => `- ${s.exercise_title} [${s.course_title}]: ${s.status}`)
          .join('\n')
      : 'No coding lab submissions yet.';

  const certSummary =
    certRows.length > 0
      ? certRows.map((c) => `- ${c.course_title} (Code: ${c.certificate_code})`).join('\n')
      : 'None earned yet.';

  return [
    `--- STUDENT PROFILE (${fullName || 'Learner'}) ---`,
    `Enrolled Courses:\n${enrollmentSummary}`,
    `Recent Quizzes:\n${quizSummary}`,
    `Recent Coding Labs:\n${labSummary}`,
    `Earned Certificates:\n${certSummary}`,
  ].join('\n\n');
};

// Build unified system prompt with STRICT language matching & Role-Specific AI Modes
const buildAssistantSystemPrompt = async ({
  mode = 'lesson',
  detailLevel = 'detailed',
  modelPreference = 'auto',
  userMessage = '',
  userId,
  userName,
  courseTitle = '',
  lessonTitle = '',
  lessonContent = '',
  exerciseTitle = '',
  exerciseInstructions = '',
  code = {},
  consoleErrors = [],
}) => {
  const [catalogText, studentProfile] = await Promise.all([
    getPlatformCatalogContext(),
    mode === 'study_guide' && userId ? getStudentProfileContext(userId, userName) : Promise.resolve(''),
  ]);

  const targetLang = detectResponseLanguage(userMessage);
  const languageRule =
    targetLang === 'amharic'
      ? 'STRICT LANGUAGE LOCK: The user wrote in Amharic (or explicitly asked for Amharic). You MUST reply naturally and clearly in Amharic (አማርኛ), keeping only code snippets and technical terms in English.'
      : 'STRICT LANGUAGE LOCK: The user wrote in English and did NOT ask for Amharic. You MUST reply 100% in English ONLY. Do NOT use any Amharic words or Ethiopic script anywhere in your answer, even if the user has an Ethiopian name or earlier messages were in Amharic.';

  const depthInstruction =
    detailLevel === 'quick'
      ? 'RESPONSE STYLE: Keep your response crisp, focused, and easy to scan (around 100-180 words) with key bullet points.'
      : modelPreference === 'deep'
        ? 'RESPONSE STYLE (DEEP ANALYSIS): Provide an in-depth, comprehensive, textbook-grade breakdown with clear headings (## and ###), step-by-step reasoning, edge cases, best practices, and clean runnable code examples.'
        : 'RESPONSE STYLE: Give a thorough, detailed, step-by-step explanation. Use clean Markdown headings (## and ###), bullet points, real-world analogies, and clean runnable code examples when helpful.';

  const roleInstruction =
    mode === 'exercise'
      ? 'ACADEMIC INTEGRITY RULE: The student is solving a graded coding exercise. Analyze their code, screenshots, and console errors carefully, explain WHY something is failing in detail, and guide them step by step with hints and small illustrative snippets. Do NOT hand over the verbatim complete final solution.'
      : mode === 'study_guide'
        ? 'ROLE: You are the AB Education AI Study Guide & Personal Learning Mentor. Use the student’s real progress data and the full AB Education course catalog below to give personalized study roadmaps, answer questions about AB Education courses, analyze uploaded photos/files, and help prepare for exams.'
        : mode === 'instructor'
          ? 'ROLE: You are the AB Education Instructor AI Teaching Assistant. Help the instructor design structured course outlines, write clear lesson notes, create HTML/CSS/JS coding lab challenges with validation rules, draft exam questions, and recommend practical ways to improve student completion based on their real teaching metrics below.'
          : mode === 'admin'
            ? 'ROLE: You are the AB Education Admin AI Platform Analyst. Help the administrator audit platform KPIs, identify bottlenecks in draft courses or enrollment completion, triage open content moderation reports, and draft clear platform announcements or operational action plans based strictly on the live platform metrics below.'
            : 'ROLE: You are the AB Education AI Coding Tutor. Explain concepts from the current lesson deeply and clearly, walk through code line by line, inspect uploaded images/files, and debug errors in the student’s sandbox.';

  const activeBlocks = [];
  if (courseTitle) activeBlocks.push(`Current Context: ${courseTitle}`);
  if (lessonTitle) activeBlocks.push(`Focus Area: ${lessonTitle}`);
  if (lessonContent) {
    activeBlocks.push(`Context Details:\n${String(lessonContent).slice(0, 2600)}`);
  }
  if (exerciseTitle) activeBlocks.push(`Current Exercise: ${exerciseTitle}`);
  if (exerciseInstructions) {
    activeBlocks.push(`Exercise Instructions:\n${String(exerciseInstructions).slice(0, 1200)}`);
  }

  if (code && (code.html || code.css || code.js)) {
    const codeSnippet = [
      code.html ? `HTML:\n${String(code.html).slice(0, 1400)}` : '',
      code.css ? `CSS:\n${String(code.css).slice(0, 1200)}` : '',
      code.js ? `JS:\n${String(code.js).slice(0, 1400)}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    activeBlocks.push(`Student's Current Sandbox Code:\n${codeSnippet}`);
  }

  if (Array.isArray(consoleErrors) && consoleErrors.length > 0) {
    activeBlocks.push(`Console Errors:\n${consoleErrors.slice(0, 5).join('\n')}`);
  }

  return [
    'You are the official AB Education AI Assistant powered by Google Gemini.',
    languageRule,
    roleInstruction,
    depthInstruction,
    'ACCURACY RULE: When answering questions about AB Education courses, modules, lessons, labs, exams, metrics, or certificates, rely strictly on the live platform data provided below.',
    catalogText ? `\n--- LIVE AB EDUCATION CATALOG ---\n${catalogText}` : '',
    studentProfile ? `\n${studentProfile}` : '',
    activeBlocks.length > 0 ? `\n--- ACTIVE CONTEXT ---\n${activeBlocks.join('\n\n')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
};

// ==========================================
// GET /api/ai/models — Live Free Models for Dropdown
// ==========================================
exports.getAvailableModels = async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.json({ models: [], lastWorkingModel: '' });
  }
  const active = await discoverActiveModels(apiKey);
  res.json({
    models: active.slice(0, 6).map((id) => ({
      id,
      busy: isModelCoolingDown(id),
    })),
    lastWorkingModel,
  });
};

// ==========================================
// POST /api/ai/tts — Natural Amharic (am) & English (en) Voice Synthesis
// ==========================================
const splitTtsChunks = (text, maxLen = 165) => {
  const cleaned = String(text || '')
    .replace(/```[\s\S]*?```/g, ' Code snippet. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[#*_~>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 950);

  if (!cleaned) return [];

  const chunks = [];
  let remaining = cleaned;

  while (remaining.length > maxLen) {
    let splitAt = remaining.lastIndexOf('. ', maxLen);
    if (splitAt < 40) splitAt = remaining.lastIndexOf('።', maxLen);
    if (splitAt < 40) splitAt = remaining.lastIndexOf(' ', maxLen);
    if (splitAt < 20) splitAt = maxLen;

    chunks.push(remaining.slice(0, splitAt + 1).trim());
    remaining = remaining.slice(splitAt + 1).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks.slice(0, 6);
};

exports.textToSpeech = async (req, res) => {
  try {
    const { text = '', lang } = req.body;
    const chunks = splitTtsChunks(text);

    if (chunks.length === 0) {
      return res.status(400).json({ message: 'No text provided for speech playback.' });
    }

    const hasEthiopic = /[\u1200-\u137F]/.test(String(text));
    const targetLang =
      lang === 'am' || lang === 'am-ET'
        ? 'am'
        : lang === 'en' || lang === 'en-US'
          ? 'en'
          : hasEthiopic
            ? 'am'
            : 'en';

    const audioBuffers = [];

    for (const chunk of chunks) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${targetLang}&q=${encodeURIComponent(chunk)}`;
        const resp = await fetch(ttsUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!resp.ok) {
          throw new Error(`TTS upstream error (${resp.status})`);
        }

        const arrBuf = await resp.arrayBuffer();
        audioBuffers.push(Buffer.from(arrBuf));
      } catch (err) {
        clearTimeout(timer);
        throw err;
      }
    }

    const combined = Buffer.concat(audioBuffers);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.send(combined);
  } catch (error) {
    console.warn('[AI TTS] Falling back to browser speech:', error.message);
    res.status(502).json({ message: 'Voice service unavailable.' });
  }
};

// Core Gemini non-streaming REST API helper
const callGemini = async ({
  systemPrompt,
  userMessage,
  attachments = [],
  history = [],
  modelPreference = 'auto',
  temperature = 0.6,
  maxOutputTokens = 2400,
  expectJson = false,
  thinkingMode = 'zero',
}) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      'AI service is not configured yet. Please add GEMINI_API_KEY in server/.env.'
    );
    err.status = 503;
    throw err;
  }

  const contents = normalizeHistory(history);
  const userParts = buildUserParts(userMessage, attachments);
  contents.push({ role: 'user', parts: userParts });

  const models = await getOrderedModelCandidates(apiKey, modelPreference);
  const thinkingAttempts = thinkingMode === 'default' ? ['default'] : [thinkingMode, 'default'];
  let lastError = null;

  for (const model of models) {
    for (const activeThinkingMode of thinkingAttempts) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45000);

      try {
        const genConfig = buildGenerationConfig(model, {
          temperature,
          maxOutputTokens,
          expectJson,
          thinkingMode: activeThinkingMode,
        });

        const response = await fetch(
          `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig: genConfig,
            }),
            signal: controller.signal,
          }
        );

        clearTimeout(timeout);
        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          const replyText = data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || '')
            .join('')
            .trim();

          if (!replyText) {
            const emptyErr = new Error('AI returned an empty response. Please try rephrasing.');
            emptyErr.status = 502;
            throw emptyErr;
          }

          lastWorkingModel = model;
          return { text: replyText, model };
        }

        const apiMsg = data?.error?.message || `Gemini API error (${response.status})`;
        if (response.status === 401 || response.status === 403) {
          const authErr = new Error('Invalid or restricted GEMINI_API_KEY on the server.');
          authErr.status = 503;
          throw authErr;
        }

        if (response.status === 400 && activeThinkingMode !== 'default' && genConfig.thinkingConfig) {
          continue;
        }

        if ([404, 429, 503].includes(response.status)) {
          markModelUnhealthy(model, response.status);
          lastError = new Error(
            response.status === 429
              ? 'AI Assistant is busy right now. Please wait a few seconds and try again.'
              : apiMsg
          );
          lastError.status = response.status;
          break;
        }

        lastError = new Error(apiMsg);
        lastError.status = response.status >= 500 ? 502 : response.status;
        throw lastError;
      } catch (error) {
        clearTimeout(timeout);
        if (error.name === 'AbortError') {
          markModelUnhealthy(model, 504);
          lastError = new Error('Gemini model took too long to respond. Trying another model...');
          lastError.status = 504;
          break;
        }
        lastError = error;
        if (error.status && ![404, 429, 503, 504].includes(error.status)) {
          throw error;
        }
        break;
      }
    }
  }

  throw lastError || new Error('Unable to reach Gemini AI service right now. Please try again.');
};

// ==========================================
// 0. REAL-TIME STREAMING SSE ENDPOINT (POST /api/ai/stream)
// Fast Failover + Deep Analysis Bounded Thinking (Zero Timeout!) + Multimodal
// ==========================================
exports.streamAssistant = async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      message: 'AI service is not configured yet. Please add GEMINI_API_KEY in server/.env.',
    });
  }

  const {
    message = '',
    attachments = [],
    history = [],
    mode = 'lesson',
    detailLevel = 'detailed',
    modelPreference = 'auto',
    courseTitle = '',
    lessonTitle = '',
    lessonContent = '',
    exerciseTitle = '',
    exerciseInstructions = '',
    code = {},
    consoleErrors = [],
  } = req.body;

  if (!String(message).trim() && (!Array.isArray(attachments) || attachments.length === 0)) {
    return res.status(400).json({ message: 'Please type a question or attach a file.' });
  }

  let systemPrompt;
  try {
    systemPrompt = await buildAssistantSystemPrompt({
      mode,
      detailLevel,
      modelPreference,
      userMessage: message,
      userId: req.user.id,
      userName: req.user.full_name,
      courseTitle,
      lessonTitle,
      lessonContent,
      exerciseTitle,
      exerciseInstructions,
      code,
      consoleErrors,
    });
  } catch (err) {
    console.error('Build AI prompt error:', err.message);
    return res.status(500).json({ message: 'Failed to prepare AI context.' });
  }

  const contents = normalizeHistory(history);
  const userParts = buildUserParts(message, attachments);
  contents.push({ role: 'user', parts: userParts });

  const models = await getOrderedModelCandidates(apiKey, modelPreference);
  const isDeepMode = modelPreference === 'deep';
  const primaryThinkingMode = isDeepMode ? 'bounded' : 'zero';
  const thinkingAttempts = [primaryThinkingMode, 'default'];

  let upstreamResponse = null;
  let activeModel = null;
  let activeController = null;
  let lastErrorMsg = 'Unable to reach Gemini AI service.';
  let lastStatus = 502;

  for (let mIdx = 0; mIdx < models.length; mIdx += 1) {
    const model = models[mIdx];
    const isLastModel = mIdx === models.length - 1;
    // Deep mode gets generous 45s connect budget; fast/auto fails over quickly at 12s
    const perModelTimeoutMs = isDeepMode ? 45000 : isLastModel ? 25000 : 12000;
    let connected = false;

    for (const activeThinkingMode of thinkingAttempts) {
      const controller = new AbortController();
      const connectTimeout = setTimeout(() => controller.abort(), perModelTimeoutMs);

      try {
        const genConfig = buildGenerationConfig(model, {
          temperature: mode === 'exercise' ? 0.5 : 0.65,
          maxOutputTokens: detailLevel === 'quick' ? 850 : isDeepMode ? 3600 : 2800,
          thinkingMode: activeThinkingMode,
        });

        const resp = await fetch(
          `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig: genConfig,
            }),
            signal: controller.signal,
          }
        );

        clearTimeout(connectTimeout);

        if (resp.ok && resp.body) {
          upstreamResponse = resp;
          activeModel = model;
          activeController = controller;
          lastWorkingModel = model;
          connected = true;
          break;
        }

        const errData = await resp.json().catch(() => ({}));
        const apiMsg = errData?.error?.message || `Gemini API error (${resp.status})`;

        if (resp.status === 401 || resp.status === 403) {
          return res.status(503).json({
            message: 'Invalid or restricted GEMINI_API_KEY on the server.',
          });
        }

        if (resp.status === 400 && activeThinkingMode !== 'default' && genConfig.thinkingConfig) {
          continue;
        }

        if ([404, 429, 503].includes(resp.status)) {
          markModelUnhealthy(model, resp.status);
          console.warn(`[AI Stream] ${model} cooling down (${resp.status}) -> switching model`);
        }

        lastErrorMsg = apiMsg;
        lastStatus = resp.status;
        break;
      } catch (err) {
        clearTimeout(connectTimeout);
        if (err.name === 'AbortError') {
          markModelUnhealthy(model, 504);
          lastErrorMsg = 'Connection to Gemini AI timed out. Please try again.';
          lastStatus = 504;
        } else {
          lastErrorMsg = err.message || 'Network error connecting to Gemini AI.';
          lastStatus = 502;
        }
        break;
      }
    }

    if (connected) break;
  }

  if (!upstreamResponse) {
    return res.status(lastStatus >= 400 ? lastStatus : 502).json({
      message:
        lastStatus === 429 || lastStatus === 503
          ? 'Gemini free-tier models are momentarily busy. Please try again in a few seconds.'
          : lastErrorMsg,
    });
  }

  // Start SSE stream immediately
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  res.write(`data: ${JSON.stringify({ model: activeModel })}\n\n`);

  const handleClientClose = () => {
    if (!res.writableEnded && activeController) {
      activeController.abort();
    }
  };
  res.on('close', handleClientClose);

  const reader = upstreamResponse.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(jsonStr);
          const chunkText = parsed?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || '')
            .join('');

          if (chunkText) {
            res.write(`data: ${JSON.stringify({ chunk: chunkText })}\n\n`);
          }
        } catch {
          // ignore partial JSON frame
        }
      }
    }

    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ done: true, model: activeModel })}\n\n`);
      res.end();
    }
  } catch (streamErr) {
    if (streamErr.name !== 'AbortError') {
      console.error('AI stream read error:', streamErr.message);
      if (!res.writableEnded) {
        res.write(
          `data: ${JSON.stringify({ error: 'Stream interrupted. Please try again.' })}\n\n`
        );
        res.end();
      }
    }
  } finally {
    res.off('close', handleClientClose);
    reader.releaseLock();
  }
};

// ==========================================
// 1. CONTEXT-AWARE CODING TUTOR (Non-streaming fallback)
// ==========================================
exports.codingTutor = async (req, res) => {
  try {
    const {
      message = '',
      attachments = [],
      history = [],
      mode = 'lesson',
      detailLevel = 'detailed',
      modelPreference = 'auto',
      courseTitle = '',
      lessonTitle = '',
      lessonContent = '',
      exerciseTitle = '',
      exerciseInstructions = '',
      code = {},
      consoleErrors = [],
    } = req.body;

    if (!String(message).trim() && (!Array.isArray(attachments) || attachments.length === 0)) {
      return res.status(400).json({ message: 'Please type a question for the AI Tutor.' });
    }

    const systemPrompt = await buildAssistantSystemPrompt({
      mode,
      detailLevel,
      modelPreference,
      userMessage: message,
      userId: req.user.id,
      userName: req.user.full_name,
      courseTitle,
      lessonTitle,
      lessonContent,
      exerciseTitle,
      exerciseInstructions,
      code,
      consoleErrors,
    });

    const aiResult = await callGemini({
      systemPrompt,
      userMessage: message,
      attachments,
      history,
      modelPreference,
      temperature: 0.55,
      maxOutputTokens: detailLevel === 'quick' ? 850 : 2800,
      thinkingMode: modelPreference === 'deep' ? 'bounded' : 'zero',
    });

    res.json({ reply: aiResult.text, model: aiResult.model });
  } catch (error) {
    console.error('AI coding tutor error:', error.message);
    res.status(error.status || 500).json({
      message: error.message || 'Failed to get a response from AI Tutor.',
    });
  }
};

// ==========================================
// 2. QUIZ MISTAKE EXPLAINER (POST-SUBMISSION REVIEW ONLY)
// ==========================================
exports.explainQuizMistake = async (req, res) => {
  try {
    const {
      quizTitle = '',
      questionText = '',
      studentAnswer = '',
      correctAnswer = '',
      isCorrect = false,
    } = req.body;

    if (!questionText || !correctAnswer) {
      return res
        .status(400)
        .json({ message: 'Question text and correct answer are required for explanation.' });
    }

    const systemPrompt = [
      'You are the AB Education AI Exam Reviewer. Reply in English only.',
      'Explain clearly and thoroughly why the correct answer is right, and if the student got it wrong, explain the exact misconception in their selected answer with a short practical example.',
    ].join('\n');

    const userPrompt = [
      quizTitle ? `Quiz: ${quizTitle}` : '',
      `Question: ${String(questionText).slice(0, 800)}`,
      `Student Answer: ${String(studentAnswer || '(No answer provided)').slice(0, 300)}`,
      `Correct Answer: ${String(correctAnswer).slice(0, 300)}`,
      `Result: ${isCorrect ? 'Student answered correctly — reinforce the concept clearly.' : 'Student answered incorrectly — explain the mistake and the right concept clearly.'}`,
    ]
      .filter(Boolean)
      .join('\n');

    const aiResult = await callGemini({
      systemPrompt,
      userMessage: userPrompt,
      modelPreference: 'fast',
      temperature: 0.4,
      maxOutputTokens: 700,
      thinkingMode: 'zero',
    });

    res.json({ explanation: aiResult.text });
  } catch (error) {
    console.error('AI quiz explanation error:', error.message);
    res.status(error.status || 500).json({
      message: error.message || 'Failed to generate AI explanation.',
    });
  }
};

// ==========================================
// 3. PERSONALIZED STUDENT AI STUDY GUIDE (Non-streaming fallback)
// ==========================================
exports.studyGuide = async (req, res) => {
  try {
    const {
      message = '',
      attachments = [],
      history = [],
      detailLevel = 'detailed',
      modelPreference = 'auto',
    } = req.body;

    if (!String(message).trim() && (!Array.isArray(attachments) || attachments.length === 0)) {
      return res.status(400).json({ message: 'Please ask a question for your AI Study Guide.' });
    }

    const systemPrompt = await buildAssistantSystemPrompt({
      mode: 'study_guide',
      detailLevel,
      modelPreference,
      userMessage: message,
      userId: req.user.id,
      userName: req.user.full_name,
    });

    const aiResult = await callGemini({
      systemPrompt,
      userMessage: message,
      attachments,
      history,
      modelPreference,
      temperature: 0.65,
      maxOutputTokens: detailLevel === 'quick' ? 850 : 2800,
      thinkingMode: modelPreference === 'deep' ? 'bounded' : 'zero',
    });

    res.json({ reply: aiResult.text, model: aiResult.model });
  } catch (error) {
    console.error('AI study guide error:', error.message);
    res.status(error.status || 500).json({
      message: error.message || 'Failed to get study guide advice.',
    });
  }
};

// ==========================================
// 4. INSTRUCTOR AI QUIZ GENERATOR (Instructor / Admin Only)
// ==========================================
exports.generateQuizQuestions = async (req, res) => {
  try {
    const {
      courseTitle = '',
      topic = '',
      difficulty = 'Beginner',
      count = 3,
      sourceContent = '',
    } = req.body;

    if (!topic || !String(topic).trim()) {
      return res.status(400).json({ message: 'Please provide a topic or lesson title.' });
    }

    const safeCount = Math.min(5, Math.max(1, Number(count) || 3));

    const systemPrompt = [
      'You are an expert computer science curriculum designer for AB Education.',
      `Generate exactly ${safeCount} high-quality assessment questions in strict JSON format.`,
      'Return ONLY a JSON object with a single key "questions", which is an array of objects matching this exact schema:',
      '{ "question_text": string, "question_type": "mcq" | "true_false" | "short_answer", "options": string[] | null, "correct_answer": string, "points": 1 }',
      'Rules:',
      '- For "mcq": provide 4 concise options in "options", and "correct_answer" MUST exactly match one of those 4 strings.',
      '- For "true_false": set "options" to ["True", "False"] and "correct_answer" to either "True" or "False".',
      '- For "short_answer": set "options" to null and "correct_answer" to a concise 1-2 word technical term.',
      '- Mix mostly mcq with at least one true_false or short_answer when count >= 3.',
    ].join('\n');

    const userPrompt = [
      courseTitle ? `Course: ${courseTitle}` : '',
      `Topic: ${String(topic).trim()}`,
      `Difficulty: ${difficulty}`,
      sourceContent ? `Reference Notes:\n${String(sourceContent).slice(0, 2000)}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const aiResult = await callGemini({
      systemPrompt,
      userMessage: userPrompt,
      modelPreference: 'fast',
      temperature: 0.5,
      maxOutputTokens: 1500,
      expectJson: true,
      thinkingMode: 'zero',
    });

    const raw = aiResult.text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(raw);
    const rawList = Array.isArray(parsed) ? parsed : parsed.questions;

    if (!Array.isArray(rawList) || rawList.length === 0) {
      return res.status(502).json({ message: 'AI could not generate valid quiz questions.' });
    }

    const validTypes = ['mcq', 'true_false', 'short_answer'];
    const questions = rawList
      .slice(0, safeCount)
      .map((q) => {
        const qType = validTypes.includes(q.question_type) ? q.question_type : 'mcq';
        let options = null;
        let correctAnswer = String(q.correct_answer || '').trim();

        if (qType === 'mcq') {
          options = Array.isArray(q.options)
            ? q.options.map((o) => String(o).trim()).filter(Boolean).slice(0, 4)
            : ['Option A', 'Option B', 'Option C', 'Option D'];
          if (!options.includes(correctAnswer) && options.length > 0) {
            correctAnswer = options[0];
          }
        } else if (qType === 'true_false') {
          options = ['True', 'False'];
          correctAnswer = correctAnswer.toLowerCase() === 'false' ? 'False' : 'True';
        }

        return {
          question_text: String(q.question_text || '').trim(),
          question_type: qType,
          options,
          correct_answer: correctAnswer,
          points: Math.max(1, Number(q.points) || 1),
        };
      })
      .filter((q) => q.question_text && q.correct_answer);

    res.json({ questions });
  } catch (error) {
    console.error('AI generate quiz questions error:', error.message);
    res.status(error.status || 500).json({
      message: error.message || 'Failed to generate quiz questions.',
    });
  }
};