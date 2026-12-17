import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  AlertCircle,
  Loader2,
  Maximize2,
  Minimize2,
  Minus,
  Pin,
  PinOff,
  Trash2,
  Plus,
  Search,
  Copy,
  Check,
  RotateCcw,
  Square,
  Download,
  Zap,
  BookOpen,
  MessageSquare,
  PanelLeft,
  PanelLeftClose,
  Pencil,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  FileCode2,
  FileText,
  ChevronDown,
  Cpu,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

// ==========================================
// PURE MODULE-LEVEL HELPERS (100% React 19 ESLint Purity Compliant)
// ==========================================
const API_BASE_URL = (
  api.defaults.baseURL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api'
).replace(/\/$/, '');

const MAX_SAVED_THREADS = 30;
const MAX_ATTACHMENTS = 3;
let uidSeq = 0;

function createUid(prefix) {
  uidSeq += 1;
  return `${prefix}-${uidSeq}-${new Date().getTime()}`;
}

function getIsoNow() {
  return new Date().toISOString();
}

function getStorageKey(userId) {
  return `ab_edu_ai_threads_${userId || 'guest'}`;
}

function loadSavedThreads(userId) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveThreadsToStorage(userId, threads) {
  try {
    const lightThreads = threads.slice(0, MAX_SAVED_THREADS).map((t) => ({
      ...t,
      messages: (t.messages || []).map((m) => ({
        ...m,
        attachments: Array.isArray(m.attachments)
          ? m.attachments.map((att) => ({
              name: att.name,
              kind: att.kind,
              mimeType: att.mimeType,
            }))
          : undefined,
      })),
    }));
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(lightThreads));
  } catch {
    // ignore storage quota errors
  }
}

function buildThreadTitle(firstPrompt) {
  const clean = String(firstPrompt || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'New Study Chat';
  return clean.length > 44 ? `${clean.slice(0, 44)}…` : clean;
}

function sortThreads(threads) {
  return [...threads].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) {
      return a.pinned ? -1 : 1;
    }
    return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
  });
}

function formatShortDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

function stripMarkdownForSpeech(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' Code snippet. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[#*_~>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function downloadChatMarkdown(title, messages) {
  const lines = [
    `# ${title || 'AB Education AI Study Notes'}`,
    `_Exported from AB Education AI Assistant_`,
    '',
    ...messages.map((m) =>
      m.role === 'user' ? `## You\n${m.text}\n` : `## AB Education AI\n${m.text}\n`
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${
    String(title || 'ab-education-ai-notes')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'study-notes'
  }.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// Compress large images in-browser before sending base64 so Vision calls stay super fast
function readImageAsAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const compressedUrl = canvas.toDataURL(outputMime, 0.82);
        const base64 = compressedUrl.split(',')[1] || '';
        resolve({
          id: createUid('att'),
          name: file.name || 'screenshot.png',
          kind: 'image',
          mimeType: outputMime,
          previewUrl: compressedUrl,
          data: base64,
        });
      };
      img.onerror = () => {
        const base64 = dataUrl.split(',')[1] || '';
        resolve({
          id: createUid('att'),
          name: file.name || 'image.png',
          kind: 'image',
          mimeType: file.type || 'image/png',
          previewUrl: dataUrl,
          data: base64,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function readDocumentAsAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        resolve({
          id: createUid('att'),
          name: file.name,
          kind: 'pdf',
          mimeType: 'application/pdf',
          data: dataUrl.split(',')[1] || '',
        });
      };
      reader.readAsDataURL(file);
      return;
    }

    reader.onload = () => {
      resolve({
        id: createUid('att'),
        name: file.name,
        kind: 'code',
        mimeType: file.type || 'text/plain',
        textContent: String(reader.result || '').slice(0, 12000),
      });
    };
    reader.readAsText(file);
  });
}

const MODEL_PRESETS = [
  {
    id: 'auto',
    label: 'Auto',
    shortLabel: 'Auto',
    desc: 'Fastest healthy free Gemini model',
  },
  {
    id: 'fast',
    label: 'Fast',
    shortLabel: 'Fast',
    desc: 'Instant answers (Flash-Lite priority)',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    shortLabel: 'Balanced',
    desc: 'Everyday tutoring & code debugging',
  },
  {
    id: 'deep',
    label: 'Deep Analysis',
    shortLabel: 'Deep',
    desc: 'Thorough step-by-step reasoning',
  },
];

// ==========================================
// RICH MARKDOWN RENDERER (H1-H4, Bold, Italic, Code Copy, HR, Bullets)
// ==========================================
function InlineFormattedLine({ text }) {
  const tokens = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
          return (
            <strong key={idx} className="font-bold text-slate-900 dark:text-white">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
          return (
            <code
              key={idx}
              className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-blue-700 dark:text-yellow-300"
            >
              {token.slice(1, -1)}
            </code>
          );
        }
        if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
          return (
            <em key={idx} className="italic text-slate-700 dark:text-slate-200">
              {token.slice(1, -1)}
            </em>
          );
        }
        return <span key={idx}>{token}</span>;
      })}
    </>
  );
}

function CodeBlockCard({ lang, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 my-2">
      <div className="px-3 py-1.5 bg-[#0f1d3d] border-b border-slate-800 flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-yellow-400">
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-200 hover:text-yellow-400 transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto font-mono text-[11px] sm:text-xs text-slate-100 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function FormattedAiText({ text }) {
  const segments = String(text || '').split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-xs sm:text-[13.5px] leading-relaxed wrap-break-word">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const firstNewline = segment.indexOf('\n');
          const lang = firstNewline > 3 ? segment.slice(3, firstNewline).trim() : 'code';
          const body =
            firstNewline > 0
              ? segment.slice(firstNewline + 1, -3).trim()
              : segment.slice(3, -3).trim();
          return <CodeBlockCard key={segIdx} lang={lang} code={body} />;
        }

        const lines = segment.split('\n');
        return (
          <div key={segIdx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;

              if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
                return (
                  <hr
                    key={lineIdx}
                    className="border-t border-slate-200 dark:border-slate-800 my-2"
                  />
                );
              }
              if (trimmed.startsWith('#### ')) {
                return (
                  <h5
                    key={lineIdx}
                    className="text-xs sm:text-[13px] font-extrabold text-slate-800 dark:text-yellow-300 pt-1"
                  >
                    <InlineFormattedLine text={trimmed.slice(5)} />
                  </h5>
                );
              }
              if (trimmed.startsWith('### ')) {
                return (
                  <h4
                    key={lineIdx}
                    className="text-xs sm:text-sm font-extrabold text-blue-700 dark:text-yellow-400 pt-1.5"
                  >
                    <InlineFormattedLine text={trimmed.slice(4)} />
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3
                    key={lineIdx}
                    className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white pt-2 border-b border-slate-200/70 dark:border-slate-800 pb-1"
                  >
                    <InlineFormattedLine text={trimmed.slice(3)} />
                  </h3>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h2
                    key={lineIdx}
                    className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white pt-2"
                  >
                    <InlineFormattedLine text={trimmed.slice(2)} />
                  </h2>
                );
              }
              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500 dark:bg-yellow-400 shrink-0 mt-2" />
                    <p className="flex-1">
                      <InlineFormattedLine text={trimmed.replace(/^[-*•]\s+/, '')} />
                    </p>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(trimmed)) {
                const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
                if (match) {
                  return (
                    <div key={lineIdx} className="flex items-start gap-2 pl-1">
                      <span className="font-bold text-blue-700 dark:text-yellow-400 shrink-0">
                        {match[1]}
                      </span>
                      <p className="flex-1">
                        <InlineFormattedLine text={match[2]} />
                      </p>
                    </div>
                  );
                }
              }

              return (
                <p key={lineIdx}>
                  <InlineFormattedLine text={line} />
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// MAIN PRO GEMINI-STYLE AI ASSISTANT DRAWER
// ==========================================
export default function AiAssistantDrawer({
  isOpen,
  onClose,
  title = 'AB Education AI Tutor',
  subtitle = 'Powered by Gemini AI',
  endpoint = '/ai/tutor',
  contextPayload = {},
  quickPrompts = [],
  welcomeMessage = 'Hi! Ask me anything about AB Education courses, upload a screenshot or PDF/code file, or speak in English or Amharic.',
  badgeText = 'Gemini AI',
}) {
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  const resolvedMode =
    contextPayload?.mode || (endpoint.includes('study-guide') ? 'study_guide' : 'lesson');

  // Persistent Chat Threads (History + Pinned)
  const [threads, setThreads] = useState(() => sortThreads(loadSavedThreads(userId)));
  const [activeThreadId, setActiveThreadId] = useState(null);

  // Layout & Menus: 'drawer' | 'maximized' | 'minimized'
  const [viewMode, setViewMode] = useState('drawer');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [detailLevel, setDetailLevel] = useState('detailed'); // 'detailed' | 'quick'

  // Model Selector Dropdown
  const [modelPreference, setModelPreference] = useState('auto');
  const [liveModels, setLiveModels] = useState([]);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);

  // Attachments (+ menu: Photos, PDFs, Code files + Drag & Drop)
  const [attachments, setAttachments] = useState([]);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Voice Input (Live Speech-to-Text in EN & አማ) & Voice Output (Real Amharic & English TTS)
  const [voiceLang, setVoiceLang] = useState('en-US'); // 'en-US' | 'am-ET'
  const [listening, setListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [loadingAudioId, setLoadingAudioId] = useState(null);

  // User Prompt Inline Editing
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [editDraftText, setEditDraftText] = useState('');

  // Composer & Streaming State
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState(null);

  const endOfChatRef = useRef(null);
  const abortRef = useRef(null);
  const textareaRef = useRef(null);
  const imageInputRef = useRef(null);
  const docInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);
  const audioUrlRef = useRef(null);
  const modelMenuRef = useRef(null);
  const attachMenuRef = useRef(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;
  const activeMessages = useMemo(
    () =>
      activeThread
        ? activeThread.messages
        : [{ id: 'welcome', role: 'assistant', text: welcomeMessage }],
    [activeThread, welcomeMessage]
  );

  const updateAndPersistThreads = (updater) => {
    setThreads((prev) => {
      const next = sortThreads(typeof updater === 'function' ? updater(prev) : updater);
      saveThreadsToStorage(userId, next);
      return next;
    });
  };

  // Load live available Gemini models once when drawer opens
  useEffect(() => {
    if (!isOpen || liveModels.length > 0) return;
    let mounted = true;
    api
      .get('/ai/models')
      .then((res) => {
        if (mounted && Array.isArray(res.data?.models)) {
          setLiveModels(res.data.models);
        }
      })
      .catch(() => {
        // presets still work seamlessly
      });
    return () => {
      mounted = false;
    };
  }, [isOpen, liveModels.length]);

  // Close popovers on outside click
  useEffect(() => {
    if (!modelMenuOpen && !attachMenuOpen) return;
    const handleOutside = (e) => {
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target)) {
        setModelMenuOpen(false);
      }
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target)) {
        setAttachMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [modelMenuOpen, attachMenuOpen]);

  // Close drawer with Escape key
  useEffect(() => {
    if (!isOpen || viewMode === 'minimized') return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (modelMenuOpen || attachMenuOpen) {
          setModelMenuOpen(false);
          setAttachMenuOpen(false);
        } else if (composerExpanded) {
          setComposerExpanded(false);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, viewMode, modelMenuOpen, attachMenuOpen, composerExpanded, onClose]);

  // Lock background page scroll while AI drawer/fullscreen modal is open
  useEffect(() => {
    if (!isOpen || viewMode === 'minimized') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, viewMode]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen && viewMode !== 'minimized' && !composerExpanded && endOfChatRef.current) {
      endOfChatRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages, sending, isOpen, viewMode, composerExpanded]);

  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      window.URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
    setLoadingAudioId(null);
  };

  // Cleanup active stream, mic & audio on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioUrlRef.current) {
        window.URL.revokeObjectURL(audioUrlRef.current);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleStopGenerating = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setSending(false);
  };

  const handleToggleMaximize = () => {
    if (viewMode === 'maximized') {
      setViewMode('drawer');
      setSidebarOpen(false);
    } else {
      setViewMode('maximized');
      setSidebarOpen(true);
    }
  };

  const handleNewChat = () => {
    handleStopGenerating();
    stopAllAudio();
    setError('');
    setEditingMsgId(null);
    setComposerExpanded(false);
    setActiveThreadId(null);
  };

  const handleSelectThread = (threadId) => {
    handleStopGenerating();
    stopAllAudio();
    setError('');
    setEditingMsgId(null);
    setActiveThreadId(threadId);
    if (viewMode === 'drawer') {
      setSidebarOpen(false);
    }
  };

  const handleTogglePin = (e, threadId) => {
    e.stopPropagation();
    updateAndPersistThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, pinned: !t.pinned } : t))
    );
  };

  const handleDeleteThread = (e, threadId) => {
    e.stopPropagation();
    updateAndPersistThreads((prev) => prev.filter((t) => t.id !== threadId));
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
    }
  };

  const handleClearUnpinned = () => {
    if (!window.confirm('Clear all unpinned chat history? Pinned chats will be kept.')) return;
    updateAndPersistThreads((prev) => {
      const kept = prev.filter((t) => t.pinned);
      if (activeThreadId && !kept.some((t) => t.id === activeThreadId)) {
        setActiveThreadId(null);
      }
      return kept;
    });
  };

  const handleCopyMessage = async (msgId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(msgId);
      window.setTimeout(() => setCopiedMsgId(null), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const handleExportCurrentChat = () => {
    const exportList = activeMessages.filter((m) => m.id !== 'welcome');
    if (exportList.length === 0) return;
    downloadChatMarkdown(activeThread?.title || title, exportList);
  };

  // ==========================================
  // VOICE INPUT (LIVE AMHARIC & ENGLISH MIC) + REAL AUDIO PLAYBACK (AMHARIC & ENGLISH TTS)
  // ==========================================
  const handleToggleMic = () => {
    if (listening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setListening(false);
      setLiveTranscript('');
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError('Voice input requires Chrome or Edge browser.');
      return;
    }

    setError('');
    setLiveTranscript('');
    const recognition = new SpeechRec();
    recognition.lang = voiceLang;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => {
      setListening(false);
      setLiveTranscript('');
    };
    recognition.onerror = (event) => {
      setListening(false);
      setLiveTranscript('');
      if (event.error === 'not-allowed') {
        setError('Microphone permission was denied. Please allow mic access in your browser.');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setError(`Voice input error: ${event.error}. Try switching between EN / አማ or retry.`);
      }
    };
    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalChunk += `${transcript} `;
        } else {
          interimChunk += transcript;
        }
      }

      if (finalChunk.trim()) {
        setInput((prev) => (prev ? `${prev} ${finalChunk.trim()}` : finalChunk.trim()));
      }
      setLiveTranscript(interimChunk);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const handleToggleSpeak = async (msgId, text) => {
    if (speakingMsgId === msgId || loadingAudioId === msgId) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    const cleaned = stripMarkdownForSpeech(text);
    if (!cleaned) return;

    const hasEthiopic = /[\u1200-\u137F]/.test(cleaned);
    const ttsLang = hasEthiopic ? 'am' : 'en';

    setLoadingAudioId(msgId);
    try {
      const token = window.localStorage.getItem('token');
      const resp = await fetch(`${API_BASE_URL}/ai/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ text: cleaned, lang: ttsLang }),
      });

      if (!resp.ok) {
        throw new Error('Backend TTS unavailable');
      }

      const audioBlob = await resp.blob();
      const url = window.URL.createObjectURL(audioBlob);
      const audio = new window.Audio(url);

      audioUrlRef.current = url;
      audioRef.current = audio;

      audio.onended = () => stopAllAudio();
      audio.onerror = () => stopAllAudio();

      setLoadingAudioId(null);
      setSpeakingMsgId(msgId);
      await audio.play();
    } catch {
      setLoadingAudioId(null);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new window.SpeechSynthesisUtterance(cleaned);
        utterance.lang = hasEthiopic ? 'am-ET' : 'en-US';
        utterance.onend = () => setSpeakingMsgId(null);
        utterance.onerror = () => setSpeakingMsgId(null);
        setSpeakingMsgId(msgId);
        window.speechSynthesis.speak(utterance);
      } else {
        setError('Voice playback is not available right now.');
      }
    }
  };

  // ==========================================
  // ATTACHMENTS: PHOTOS, SCREENSHOTS (Ctrl+V), PDF, CODE FILES & DRAG-DROP
  // ==========================================
  const handleFilesSelected = async (fileList, kindHint = 'auto') => {
    if (!fileList || fileList.length === 0) return;
    setAttachMenuOpen(false);
    setError('');

    const remainingSlots = MAX_ATTACHMENTS - attachments.length;
    if (remainingSlots <= 0) {
      setError(`You can attach up to ${MAX_ATTACHMENTS} files per message.`);
      return;
    }

    const picked = Array.from(fileList).slice(0, remainingSlots);
    const loaded = [];

    for (const file of picked) {
      if (file.size > 8 * 1024 * 1024) {
        setError(`"${file.name}" is larger than 8MB. Please pick a smaller file.`);
        continue;
      }
      try {
        const isImg = kindHint === 'image' || file.type.startsWith('image/');
        const att = isImg
          ? await readImageAsAttachment(file)
          : await readDocumentAsAttachment(file);
        loaded.push(att);
      } catch (err) {
        setError(err.message || `Failed to read ${file.name}`);
      }
    }

    if (loaded.length > 0) {
      setAttachments((prev) => [...prev, ...loaded].slice(0, MAX_ATTACHMENTS));
    }
  };

  const handlePasteInTextarea = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const imageFiles = [];
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) imageFiles.push(file);
      }
    }
    if (imageFiles.length > 0) {
      e.preventDefault();
      handleFilesSelected(imageFiles, 'image');
    }
  };

  const handleDropFiles = (e) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer?.files?.length) {
      handleFilesSelected(e.dataTransfer.files, 'auto');
    }
  };

  const handleRemoveAttachment = (attId) => {
    setAttachments((prev) => prev.filter((a) => a.id !== attId));
  };

  // ==========================================
  // THREAD STREAMING HELPERS
  // ==========================================
  const appendChunkToMessage = (threadId, msgId, chunk, modelName) => {
    updateAndPersistThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          updatedAt: getIsoNow(),
          messages: t.messages.map((m) =>
            m.id === msgId
              ? { ...m, text: `${m.text}${chunk}`, model: modelName || m.model }
              : m
          ),
        };
      })
    );
  };

  const setMessageModelTag = (threadId, msgId, modelName) => {
    if (!modelName) return;
    updateAndPersistThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          messages: t.messages.map((m) => (m.id === msgId ? { ...m, model: modelName } : m)),
        };
      })
    );
  };

  const replaceMessageText = (threadId, msgId, finalText, modelName) => {
    updateAndPersistThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          updatedAt: getIsoNow(),
          messages: t.messages.map((m) =>
            m.id === msgId ? { ...m, text: finalText, model: modelName || m.model } : m
          ),
        };
      })
    );
  };

  const removeEmptyAssistantPlaceholder = (threadId, msgId) => {
    updateAndPersistThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          messages: t.messages.filter((m) => !(m.id === msgId && !m.text.trim())),
        };
      })
    );
  };

  // Core send function with Real-Time SSE Streaming + Multimodal Attachments
  const sendMessage = async (promptText, options = {}) => {
    const cleaned = String(promptText || '').trim();
    const pendingAttachments = options.overrideAttachments ?? attachments;

    if ((!cleaned && pendingAttachments.length === 0) || sending) return;

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setListening(false);
      setLiveTranscript('');
    }

    setError('');
    setInput('');
    setEditingMsgId(null);
    setComposerExpanded(false);
    if (!options.overrideAttachments) {
      setAttachments([]);
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const displayPrompt = cleaned || 'Please analyze the attached file(s).';
    const userMsg = {
      id: createUid('u'),
      role: 'user',
      text: displayPrompt,
      attachments:
        pendingAttachments.length > 0
          ? pendingAttachments.map((a) => ({
              name: a.name,
              kind: a.kind,
              mimeType: a.mimeType,
              previewUrl: a.previewUrl,
            }))
          : undefined,
    };
    const assistantMsgId = createUid('a');
    const assistantPlaceholder = { id: assistantMsgId, role: 'assistant', text: '', model: '' };
    const nowIso = getIsoNow();

    let targetThreadId = activeThreadId;
    let historyToSend;

    if (!targetThreadId || !activeThread) {
      targetThreadId = createUid('chat');
      const newThread = {
        id: targetThreadId,
        title: buildThreadTitle(displayPrompt),
        pinned: false,
        mode: resolvedMode,
        contextLabel: subtitle || title,
        updatedAt: nowIso,
        messages: [userMsg, assistantPlaceholder],
      };
      updateAndPersistThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(targetThreadId);
      historyToSend = [];
    } else {
      const baseMessages = options.baseMessages || activeThread.messages;
      historyToSend = baseMessages
        .filter((m) => m.id !== 'welcome' && m.text.trim())
        .map((m) => ({ role: m.role, text: m.text }));

      updateAndPersistThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                title: baseMessages.length === 0 ? buildThreadTitle(displayPrompt) : t.title,
                updatedAt: nowIso,
                messages: [...baseMessages, userMsg, assistantPlaceholder],
              }
            : t
        )
      );
    }

    setSending(true);
    const controller = new AbortController();
    abortRef.current = controller;

    const requestBody = {
      ...contextPayload,
      mode: resolvedMode,
      detailLevel,
      modelPreference,
      message: displayPrompt,
      attachments: pendingAttachments.map((a) => ({
        name: a.name,
        mimeType: a.mimeType,
        data: a.data,
        textContent: a.textContent,
      })),
      history: historyToSend,
    };

    try {
      const token = window.localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/ai/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || `AI service error (${response.status})`);
      }

      if (!response.body) {
        const fallbackRes = await api.post(endpoint, requestBody);
        replaceMessageText(
          targetThreadId,
          assistantMsgId,
          fallbackRes.data?.reply || 'No response generated.',
          fallbackRes.data?.model
        );
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let receivedAnyText = false;
      let streamedModel = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr || payloadStr === '[DONE]') continue;

          try {
            const parsed = JSON.parse(payloadStr);
            if (parsed.model) {
              streamedModel = parsed.model;
              setMessageModelTag(targetThreadId, assistantMsgId, parsed.model);
            }
            if (parsed.chunk) {
              receivedAnyText = true;
              appendChunkToMessage(targetThreadId, assistantMsgId, parsed.chunk, streamedModel);
            }
            if (parsed.error) {
              setError(parsed.error);
            }
          } catch {
            // ignore incomplete frame
          }
        }
      }

      if (!receivedAnyText) {
        removeEmptyAssistantPlaceholder(targetThreadId, assistantMsgId);
        setError('AI returned an empty response. Please try again.');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        removeEmptyAssistantPlaceholder(targetThreadId, assistantMsgId);
      } else {
        removeEmptyAssistantPlaceholder(targetThreadId, assistantMsgId);
        setError(err.message || 'Unable to reach AI Assistant right now. Please try again.');
      }
    } finally {
      abortRef.current = null;
      setSending(false);
    }
  };

  // User Prompt Edit & Resend
  const handleStartEditPrompt = (msg) => {
    if (sending) return;
    setEditingMsgId(msg.id);
    setEditDraftText(msg.text);
  };

  const handleSaveEditedPrompt = (msgIndex) => {
    if (!activeThread || !editDraftText.trim() || sending) return;
    const priorMessages = activeThread.messages.slice(0, msgIndex);
    sendMessage(editDraftText.trim(), {
      baseMessages: priorMessages,
      overrideAttachments: [],
    });
  };

  const handleRegenerateLast = () => {
    if (!activeThread || sending) return;
    const msgs = activeThread.messages;
    let lastUserIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i -= 1) {
      if (msgs[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx === -1) return;
    const promptToRetry = msgs[lastUserIdx].text;
    const priorMessages = msgs.slice(0, lastUserIdx);
    sendMessage(promptToRetry, {
      baseMessages: priorMessages,
      overrideAttachments: [],
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleTextareaKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !composerExpanded) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!composerExpanded) {
      e.target.style.height = 'auto';
      e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
    }
  };

  if (!isOpen) return null;

  // ==========================================
  // MINIMIZED FLOATING BAR VIEW (Bottom-Right)
  // ==========================================
  if (viewMode === 'minimized') {
    return (
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 bg-[#122652] dark:bg-slate-900 text-white border border-blue-700/70 dark:border-slate-700 rounded-2xl shadow-2xl px-4 py-2.5">
        <div className="w-8 h-8 rounded-xl bg-blue-600/80 text-yellow-400 flex items-center justify-center shrink-0">
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
        </div>
        <button
          type="button"
          onClick={() => setViewMode('drawer')}
          className="text-left min-w-0 pr-2 cursor-pointer"
        >
          <p className="text-xs font-extrabold text-white truncate max-w-44">
            {activeThread?.title || title}
          </p>
          <p className="text-[10px] text-blue-200">
            {sending ? 'Writing response...' : 'Click to restore AI chat'}
          </p>
        </button>

        <div className="flex items-center gap-1 border-l border-blue-800/80 pl-2">
          <button
            type="button"
            onClick={() => {
              setViewMode('maximized');
              setSidebarOpen(true);
            }}
            title="Maximize fullscreen"
            aria-label="Maximize fullscreen"
            className="w-7 h-7 rounded-lg text-blue-200 hover:text-white hover:bg-blue-800 flex items-center justify-center transition cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close AI Assistant"
            aria-label="Close AI Assistant"
            className="w-7 h-7 rounded-lg text-blue-200 hover:text-white hover:bg-blue-800 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  const isMaximized = viewMode === 'maximized';

  const selectedModelPreset = MODEL_PRESETS.find((p) => p.id === modelPreference);
  const activeModelButtonLabel = selectedModelPreset
    ? selectedModelPreset.shortLabel
    : modelPreference.replace(/^gemini-/, '').slice(0, 14);

  const filteredThreads = threads.filter((t) => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      t.title.toLowerCase().includes(q) ||
      t.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  });

  const pinnedThreads = filteredThreads.filter((t) => t.pinned);
  const recentThreads = filteredThreads.filter((t) => !t.pinned);

  // Calm, muted selected-chat styling (eye-friendly, never loud or glaring)
  const renderThreadRow = (thread) => {
    const isSelected = thread.id === activeThreadId;
    return (
      <div
        key={thread.id}
        onClick={() => handleSelectThread(thread.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSelectThread(thread.id);
          }
        }}
        className={`group flex items-start justify-between gap-2 px-2.5 py-2 rounded-xl border transition cursor-pointer ${
          isSelected
            ? 'bg-[#dde6f5] dark:bg-slate-800 text-slate-900 dark:text-white border-slate-300/90 dark:border-slate-600'
            : 'bg-transparent border-transparent hover:bg-slate-200/60 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {thread.pinned && (
              <Pin
                className={`w-3 h-3 shrink-0 ${
                  isSelected ? 'text-blue-700 dark:text-yellow-400' : 'text-amber-500/80'
                }`}
              />
            )}
            <p className={`text-xs truncate ${isSelected ? 'font-bold' : 'font-semibold'}`}>
              {thread.title}
            </p>
          </div>
          <p className="text-[10px] mt-0.5 truncate text-slate-400 dark:text-slate-500">
            {thread.messages.length} msgs • {formatShortDate(thread.updatedAt)}
          </p>
        </div>

        <div className="flex items-center gap-0.5 shrink-0 opacity-75 group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => handleTogglePin(e, thread.id)}
            title={thread.pinned ? 'Unpin chat' : 'Pin chat'}
            aria-label={thread.pinned ? 'Unpin chat' : 'Pin chat'}
            className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-blue-700 dark:hover:text-yellow-400 hover:bg-white/70 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            {thread.pinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={(e) => handleDeleteThread(e, thread.id)}
            title="Delete chat"
            aria-label="Delete chat"
            className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-yellow-300 hover:bg-white/70 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`fixed inset-0 z-50 bg-slate-950/55 flex ${
        isMaximized ? 'items-center justify-center p-2 sm:p-4' : 'justify-end'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className={`bg-[#f1f5f9] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
          isMaximized
            ? 'w-full h-full max-w-6xl rounded-2xl'
            : sidebarOpen
              ? 'w-full max-w-3xl h-full border-l'
              : 'w-full max-w-lg h-full border-l'
        }`}
      >
        {/* Hidden File Inputs safely INSIDE the stopPropagation container so uploads NEVER close the chat */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          onClick={(e) => e.stopPropagation()}
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files, 'image');
            e.target.value = '';
          }}
        />
        <input
          ref={docInputRef}
          type="file"
          accept=".pdf,.txt,.md,.js,.jsx,.ts,.tsx,.html,.css,.py,.sql,.json,.csv"
          multiple
          onClick={(e) => e.stopPropagation()}
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files, 'doc');
            e.target.value = '';
          }}
        />

        {/* Subtle Brand Top Accent */}
        <div className="h-1 w-full bg-yellow-400 shrink-0" />

        {/* Pro Header Bar */}
        <div className="px-3.5 sm:px-5 py-3 bg-[#122652] dark:bg-slate-950 text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Left-Side Open/Close History Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              title={sidebarOpen ? 'Close chat history sidebar' : 'Open chat history sidebar'}
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer shrink-0 ${
                sidebarOpen
                  ? 'bg-white/15 text-yellow-400'
                  : 'text-blue-200 hover:text-white hover:bg-white/10'
              }`}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4.5 h-4.5" />
              ) : (
                <PanelLeft className="w-4.5 h-4.5" />
              )}
            </button>

            <div className="w-8 h-8 rounded-xl bg-blue-600/80 text-yellow-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold text-white truncate">{title}</h2>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-yellow-400/90 text-slate-950 shrink-0">
                  {badgeText}
                </span>
              </div>
              <p className="text-[11px] text-blue-200/85 truncate">{subtitle}</p>
            </div>
          </div>

          {/* Right Window Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              title="Start new chat"
              aria-label="New chat"
              className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleExportCurrentChat}
              disabled={activeMessages.filter((m) => m.id !== 'welcome').length === 0}
              title="Export chat as Markdown study notes"
              aria-label="Export chat"
              className="hidden sm:flex w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 disabled:opacity-40 items-center justify-center transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode('minimized')}
              title="Minimize to floating bar"
              aria-label="Minimize chat"
              className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleMaximize}
              title={isMaximized ? 'Restore drawer size' : 'Maximize fullscreen'}
              aria-label={isMaximized ? 'Restore drawer size' : 'Maximize fullscreen'}
              className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            >
              {isMaximized ? (
                <Minimize2 className="w-4 h-4 text-yellow-400" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              title="Close AI Assistant"
              aria-label="Close AI Assistant"
              className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body Layout: Collapsible Left History Sidebar + Main Soft-Toned Chat Workspace */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {sidebarOpen && (
            <aside className="w-58 sm:w-64 shrink-0 border-r border-slate-200/90 dark:border-slate-800 bg-[#e8edf5] dark:bg-slate-900/90 flex flex-col overflow-hidden">
              {/* Compact, Soft-Toned New Chat Button + Search */}
              <div className="p-3 space-y-2 border-b border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="inline-flex items-center gap-1.5 bg-white/90 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold py-1.5 px-3 rounded-lg transition cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-500 dark:text-yellow-400" />
                  <span>New chat</span>
                </button>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search chats..."
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 text-xs text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain p-2.5 space-y-3.5">
                {filteredThreads.length === 0 ? (
                  <div className="py-10 text-center space-y-1.5">
                    <MessageSquare className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto" />
                    <p className="text-xs font-semibold text-slate-500">No saved chats yet</p>
                    <p className="text-[11px] text-slate-400">
                      Conversations save automatically and can be pinned.
                    </p>
                  </div>
                ) : (
                  <>
                    {pinnedThreads.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Pin className="w-2.5 h-2.5" />
                          Pinned ({pinnedThreads.length})
                        </p>
                        <div className="space-y-1">{pinnedThreads.map(renderThreadRow)}</div>
                      </div>
                    )}

                    {recentThreads.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Recent ({recentThreads.length})
                        </p>
                        <div className="space-y-1">{recentThreads.map(renderThreadRow)}</div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {recentThreads.length > 0 && (
                <div className="p-2 border-t border-slate-200/80 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={handleClearUnpinned}
                    className="w-full text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 py-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    Clear Unpinned History
                  </button>
                </div>
              )}
            </aside>
          )}

          {/* MAIN SOFT-BACKGROUND CHAT WORKSPACE */}
          <div className="flex-1 min-w-0 flex flex-col bg-[#f1f5f9] dark:bg-[#0f172a]">
            {/* Subtle Toolbar: Response Depth + Starter Quick Prompts */}
            <div className="px-4 py-2 bg-[#e8edf5]/70 dark:bg-slate-900/70 border-b border-slate-200/80 dark:border-slate-800 space-y-2 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Response Depth:
                </span>
                <div className="inline-flex p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-300/60 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setDetailLevel('detailed')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      detailLevel === 'detailed'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <BookOpen className="w-3 h-3 text-blue-600 dark:text-yellow-400" />
                    Detailed
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailLevel('quick')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      detailLevel === 'quick'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <Zap className="w-3 h-3 text-amber-500" />
                    Quick
                  </button>
                </div>
              </div>

              {quickPrompts.length > 0 && activeMessages.length <= 1 && !composerExpanded && (
                <div className="flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={sending}
                      onClick={() => sendMessage(prompt)}
                      className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-white/85 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-yellow-400 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-yellow-300 disabled:opacity-50 transition cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Messages Feed (Hidden smoothly when Composer is Expanded Fullscreen) */}
            {!composerExpanded && (
              <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
                {activeMessages.map((msg, idx) => {
                  const isUser = msg.role === 'user';
                  const isLastAssistant = !isUser && idx === activeMessages.length - 1;
                  const isStreamingThis = isLastAssistant && sending;
                  const isEditingThis = isUser && editingMsgId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isUser
                            ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300/70 dark:border-slate-700'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-yellow-400'
                        }`}
                      >
                        {isUser ? (
                          <User className="w-3.5 h-3.5" />
                        ) : isStreamingThis && !msg.text ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Bot className="w-3.5 h-3.5" />
                        )}
                      </div>

                      <div
                        className={`${isMaximized ? 'max-w-[78%]' : 'max-w-[87%]'} space-y-1.5 ${
                          isUser ? 'items-end flex flex-col' : ''
                        }`}
                      >
                        {isEditingThis ? (
                          <div className="w-full min-w-64 sm:min-w-80 rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-3 space-y-2.5 shadow-sm">
                            <textarea
                              rows={3}
                              value={editDraftText}
                              onChange={(e) => setEditDraftText(e.target.value)}
                              className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingMsgId(null)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={!editDraftText.trim()}
                                onClick={() => handleSaveEditedPrompt(idx)}
                                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white cursor-pointer"
                              >
                                Save &amp; Send
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Calm, Soft Muted User Prompt Bubble + Soft Off-White AI Card */
                          <div
                            className={`rounded-2xl px-4 py-3 ${
                              isUser
                                ? 'bg-[#dfe7f4] dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300/70 dark:border-slate-700 text-xs sm:text-sm leading-relaxed'
                                : 'bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs'
                            }`}
                          >
                            {/* Display attached images/files inside user bubble */}
                            {isUser &&
                              Array.isArray(msg.attachments) &&
                              msg.attachments.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-2.5">
                                  {msg.attachments.map((att, aIdx) =>
                                    att.previewUrl ? (
                                      <img
                                        key={aIdx}
                                        src={att.previewUrl}
                                        alt={att.name}
                                        className="w-22 h-22 object-cover rounded-xl border border-slate-300/80 dark:border-slate-600"
                                      />
                                    ) : (
                                      <div
                                        key={aIdx}
                                        className="w-24 h-22 rounded-xl bg-white/80 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 p-2 flex flex-col justify-between"
                                      >
                                        <span className="text-[10px] font-extrabold uppercase text-blue-700 dark:text-yellow-400">
                                          {att.kind === 'pdf' ? 'PDF' : 'FILE'}
                                        </span>
                                        <p className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 line-clamp-2 break-all leading-tight">
                                          {att.name}
                                        </p>
                                      </div>
                                    )
                                  )}
                                </div>
                              )}

                            {isUser ? (
                              <p className="whitespace-pre-wrap">{msg.text}</p>
                            ) : msg.text ? (
                              <FormattedAiText text={msg.text} />
                            ) : (
                              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                                <span>
                                  {modelPreference === 'deep'
                                    ? 'Analyzing deeply...'
                                    : 'Thinking...'}
                                </span>
                              </span>
                            )}
                          </div>
                        )}

                        {/* User Prompt Actions: Copy & Edit */}
                        {isUser && !isEditingThis && (
                          <div className="flex items-center gap-2.5 pr-1">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-600 dark:hover:text-yellow-400 transition cursor-pointer"
                            >
                              {copiedMsgId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-500" />
                                  <span className="text-emerald-600 dark:text-emerald-400">
                                    Copied
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            {activeThread && (
                              <button
                                type="button"
                                disabled={sending}
                                onClick={() => handleStartEditPrompt(msg)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-600 dark:hover:text-yellow-400 disabled:opacity-40 transition cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                            )}
                          </div>
                        )}

                        {/* AI Reply Actions: Copy, Listen (Real Amharic & English Audio), Regenerate */}
                        {!isUser && msg.id !== 'welcome' && msg.text && !isStreamingThis && (
                          <div className="flex flex-wrap items-center gap-3 pl-1">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-600 dark:hover:text-yellow-400 transition cursor-pointer"
                            >
                              {copiedMsgId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-500" />
                                  <span className="text-emerald-600 dark:text-emerald-400">
                                    Copied
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleSpeak(msg.id, msg.text)}
                              className={`inline-flex items-center gap-1 text-[11px] font-medium transition cursor-pointer ${
                                speakingMsgId === msg.id || loadingAudioId === msg.id
                                  ? 'text-blue-600 dark:text-yellow-400 font-semibold'
                                  : 'text-slate-500 hover:text-blue-600 dark:hover:text-yellow-400'
                              }`}
                            >
                              {loadingAudioId === msg.id ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  <span>Loading Voice...</span>
                                </>
                              ) : speakingMsgId === msg.id ? (
                                <>
                                  <VolumeX className="w-3 h-3" />
                                  <span>Stop Voice</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3" />
                                  <span>Listen</span>
                                </>
                              )}
                            </button>

                            {isLastAssistant && (
                              <button
                                type="button"
                                onClick={handleRegenerateLast}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-600 dark:hover:text-yellow-400 transition cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Regenerate</span>
                              </button>
                            )}

                            {msg.model && (
                              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                                {msg.model}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {error && (
                  <div className="flex items-start gap-2 text-xs font-semibold px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-yellow-400/15 border border-amber-300 dark:border-yellow-500/40 text-slate-900 dark:text-yellow-200">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div ref={endOfChatRef} />
              </div>
            )}

            {/* ==========================================
                REAL GEMINI-STYLE BOTTOM COMPOSER BAR (WITH EXPANDABLE FULLSCREEN BOX)
                ========================================== */}
            <form
              onSubmit={handleSubmit}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={handleDropFiles}
              className={`p-3 sm:p-4 border-t border-slate-200/80 dark:border-slate-800 bg-[#e8edf5]/60 dark:bg-slate-900/70 ${
                composerExpanded ? 'flex-1 flex flex-col' : 'shrink-0'
              }`}
            >
              <div
                className={`relative rounded-2xl border bg-white/95 dark:bg-slate-900 transition p-3 flex flex-col gap-2.5 ${
                  composerExpanded ? 'flex-1' : ''
                } ${
                  isDraggingFile
                    ? 'border-blue-500 ring-2 ring-blue-500/25'
                    : 'border-slate-300/80 dark:border-slate-700 focus-within:border-blue-500 dark:focus-within:border-yellow-400/70 focus-within:ring-2 focus-within:ring-blue-500/15'
                }`}
              >
                {/* Top-Right Composer Expand / Collapse Toggle */}
                <button
                  type="button"
                  onClick={() => setComposerExpanded((prev) => !prev)}
                  title={composerExpanded ? 'Collapse prompt box' : 'Expand prompt box'}
                  aria-label={composerExpanded ? 'Collapse prompt box' : 'Expand prompt box'}
                  className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  {composerExpanded ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Real Gemini-Style Square Attachment Preview Cards (Images + PDFs + Code Files) */}
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pr-8 pt-0.5">
                    {attachments.map((att) => (
                      <div
                        key={att.id}
                        className="relative group w-24 h-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-2xs shrink-0"
                      >
                        {att.previewUrl ? (
                          <img
                            src={att.previewUrl}
                            alt={att.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full p-2.5 flex flex-col justify-between bg-slate-100 dark:bg-slate-800">
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase text-blue-700 dark:text-yellow-400">
                              {att.kind === 'pdf' ? (
                                <FileText className="w-3 h-3" />
                              ) : (
                                <FileCode2 className="w-3 h-3" />
                              )}
                              {att.kind === 'pdf' ? 'PDF' : 'CODE'}
                            </span>
                            <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 line-clamp-3 break-all leading-tight">
                              {att.name}
                            </p>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(att.id)}
                          aria-label={`Remove ${att.name}`}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 hover:bg-slate-950 text-white flex items-center justify-center transition cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Live Voice Transcript Banner when Mic is Active */}
                {listening && (
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-yellow-400/15 border border-amber-300/80 text-xs text-slate-800 dark:text-yellow-200 pr-8">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping shrink-0" />
                    <span className="font-semibold">
                      Listening ({voiceLang === 'am-ET' ? 'አማርኛ' : 'English'}):
                    </span>
                    <span className="truncate italic opacity-85">
                      {liveTranscript || 'Speak now...'}
                    </span>
                  </div>
                )}

                {/* Multi-line Textarea (Supports Ctrl+V Screenshot Paste & Expanded Writing Mode) */}
                <textarea
                  ref={textareaRef}
                  rows={composerExpanded ? 10 : 1}
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleTextareaKeyDown}
                  onPaste={handlePasteInTextarea}
                  disabled={sending}
                  placeholder={
                    isDraggingFile
                      ? 'Drop photo, PDF, or code file here...'
                      : 'Ask AB Education AI, paste a screenshot (Ctrl+V), or upload a file...'
                  }
                  className={`w-full resize-none bg-transparent pl-1 pr-8 py-1 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none ${
                    composerExpanded ? 'flex-1 min-h-40' : 'max-h-36'
                  }`}
                />

                {/* Bottom Controls Bar: Left (+) | Right (Model Dropdown + Voice EN/አማ + Mic + Send/Stop) */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  {/* Left: "+" Upload Menu */}
                  <div ref={attachMenuRef} className="relative">
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => {
                        setAttachMenuOpen((prev) => !prev);
                        setModelMenuOpen(false);
                      }}
                      title="Upload photo, screenshot, PDF, or code file"
                      aria-label="Add attachment"
                      className={`w-8 h-8 rounded-full flex items-center justify-center border transition cursor-pointer disabled:opacity-50 ${
                        attachMenuOpen
                          ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>

                    {attachMenuOpen && (
                      <div className="absolute bottom-full left-0 mb-2 w-58 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-1.5 z-40">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAttachMenuOpen(false);
                            imageInputRef.current?.click();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                        >
                          <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-yellow-400 flex items-center justify-center shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              Upload Photo / Screenshot
                            </p>
                            <p className="text-[10px] text-slate-500">PNG, JPG, WebP or Ctrl+V</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAttachMenuOpen(false);
                            docInputRef.current?.click();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                        >
                          <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-yellow-400/20 text-amber-700 dark:text-yellow-400 flex items-center justify-center shrink-0">
                            <FileCode2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              Upload PDF or Code File
                            </p>
                            <p className="text-[10px] text-slate-500">PDF, JS, JSX, HTML, PY, SQL</p>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Right: Model Selector Dropdown + Voice Language & Mic + Send/Stop */}
                  <div className="flex items-center gap-1.5">
                    {/* Model Selector Dropdown */}
                    <div ref={modelMenuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setModelMenuOpen((prev) => !prev);
                          setAttachMenuOpen(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                      >
                        <Cpu className="w-3 h-3 text-blue-600 dark:text-yellow-400" />
                        <span className="max-w-24 truncate">{activeModelButtonLabel}</span>
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </button>

                      {modelMenuOpen && (
                        <div className="absolute bottom-full right-0 mb-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-1.5 z-40 space-y-1">
                          <p className="px-2.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Gemini Performance Mode
                          </p>
                          {MODEL_PRESETS.map((preset) => {
                            const selected = modelPreference === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  setModelPreference(preset.id);
                                  setModelMenuOpen(false);
                                }}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                                  selected
                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                <div>
                                  <p className="text-xs font-bold">{preset.label}</p>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                    {preset.desc}
                                  </p>
                                </div>
                                {selected && (
                                  <Check className="w-3.5 h-3.5 text-blue-600 dark:text-yellow-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}

                          {liveModels.length > 0 && (
                            <>
                              <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                              <p className="px-2.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Direct Free Models
                              </p>
                              <div className="max-h-36 overflow-y-auto space-y-0.5">
                                {liveModels.map((m) => {
                                  const selected = modelPreference === m.id;
                                  return (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() => {
                                        setModelPreference(m.id);
                                        setModelMenuOpen(false);
                                      }}
                                      className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-left text-[11px] font-mono transition cursor-pointer ${
                                        selected
                                          ? 'bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-yellow-300 font-bold'
                                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                                      }`}
                                    >
                                      <span className="truncate">{m.id}</span>
                                      {m.busy && !selected && (
                                        <span className="text-[9px] font-sans font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-yellow-400/20 text-amber-800 dark:text-yellow-300 shrink-0">
                                          Busy
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Voice Language Toggle (EN / አማ) */}
                    <button
                      type="button"
                      onClick={() =>
                        setVoiceLang((prev) => (prev === 'en-US' ? 'am-ET' : 'en-US'))
                      }
                      title="Switch voice input language (English / Amharic)"
                      className="px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-200 transition cursor-pointer"
                    >
                      {voiceLang === 'am-ET' ? 'አማ' : 'EN'}
                    </button>

                    {/* Voice Input Mic Button */}
                    <button
                      type="button"
                      disabled={sending}
                      onClick={handleToggleMic}
                      title={
                        listening
                          ? 'Stop voice recording'
                          : `Speak in ${voiceLang === 'am-ET' ? 'Amharic (አማርኛ)' : 'English'}`
                      }
                      aria-label="Voice input"
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer disabled:opacity-50 ${
                        listening
                          ? 'bg-amber-400 text-slate-950 animate-pulse shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>

                    {/* Send or Stop Button */}
                    {sending ? (
                      <button
                        type="button"
                        onClick={handleStopGenerating}
                        title="Stop generating"
                        aria-label="Stop generating"
                        className="inline-flex items-center justify-center gap-1 h-8 px-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition cursor-pointer shrink-0"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        <span>Stop</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!input.trim() && attachments.length === 0}
                        aria-label="Send message"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1d4ed8] hover:bg-blue-700 disabled:opacity-40 text-white transition cursor-pointer shrink-0"
                      >
                        <Send className="w-3.5 h-3.5 text-yellow-400" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}