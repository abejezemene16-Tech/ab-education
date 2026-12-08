import { useState, useEffect, useRef, useId } from 'react';
import Editor from '@monaco-editor/react';
import { Play, RotateCcw, Terminal, Code2, Eye, Trash2 } from 'lucide-react';

const TAB_CONFIG = [
  { id: 'html', label: 'index.html', language: 'html', badgeColor: 'text-yellow-400' },
  { id: 'css', label: 'styles.css', language: 'css', badgeColor: 'text-blue-400' },
  { id: 'js', label: 'script.js', language: 'javascript', badgeColor: 'text-yellow-300' },
];

// HTML + CSS + JS አንድ ላይ አጣምሮ ለ Sandboxed iframe የሚሆን ሙሉ ገጽ ይገነባል
function buildSrcDoc(html, css, js, sandboxId) {
  const safeJs = String(js || '').replace(/<\/script>/gi, '<\\/script>');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      margin: 0;
      padding: 16px;
      color: #0f172a;
      background: #ffffff;
    }
    ${css || ''}
  </style>
</head>
<body>
  ${html || ''}
  <script>
    (function () {
      var SANDBOX_ID = ${JSON.stringify(sandboxId)};
      function formatArg(arg) {
        if (typeof arg === 'string') return arg;
        if (arg === undefined) return 'undefined';
        if (arg === null) return 'null';
        try { return JSON.stringify(arg); } catch (e) { return String(arg); }
      }
      function sendLog(level, args) {
        var text = Array.prototype.slice.call(args).map(formatArg).join(' ');
        window.parent.postMessage({ type: 'AB_SANDBOX_LOG', sandboxId: SANDBOX_ID, level: level, message: text }, '*');
      }
      var origLog = console.log;
      var origWarn = console.warn;
      var origError = console.error;
      console.log = function () { sendLog('log', arguments); origLog.apply(console, arguments); };
      console.warn = function () { sendLog('warn', arguments); origWarn.apply(console, arguments); };
      console.error = function () { sendLog('error', arguments); origError.apply(console, arguments); };
      window.onerror = function (msg, _src, line) {
        sendLog('error', ['Runtime Error (line ' + line + '): ' + msg]);
      };
    })();
  </script>
  <script>
    try {
      ${safeJs}
    } catch (err) {
      console.error(err && err.message ? err.message : String(err));
    }
  </script>
</body>
</html>`;
}

export default function CodeEditor({
  initialHtml = '',
  initialCss = '',
  initialJs = '',
  allowedTabs = ['html', 'css', 'js'],
  defaultTab,
  height = '340px',
  title = 'Interactive Code Sandbox',
  onCodeChange,
  onConsoleChange,
  onConsoleErrorChange,
  onJsDirtyChange,
}) {
  const sandboxId = useId();
  const visibleTabs = TAB_CONFIG.filter((t) => allowedTabs.includes(t.id));
  const initialActiveTab =
    defaultTab && allowedTabs.includes(defaultTab)
      ? defaultTab
      : visibleTabs[0]?.id || 'html';

  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [html, setHtml] = useState(initialHtml || '');
  const [css, setCss] = useState(initialCss || '');
  const [js, setJs] = useState(initialJs || '');

  const [previewDoc, setPreviewDoc] = useState(() =>
    buildSrcDoc(initialHtml || '', initialCss || '', initialJs || '', sandboxId)
  );
  const [runCount, setRunCount] = useState(1);
  const [logs, setLogs] = useState([]);

  const logsRef = useRef([]);
  const errorsRef = useRef([]);
  const onConsoleChangeRef = useRef(onConsoleChange);
  const onConsoleErrorChangeRef = useRef(onConsoleErrorChange);

  useEffect(() => {
    onConsoleChangeRef.current = onConsoleChange;
    onConsoleErrorChangeRef.current = onConsoleErrorChange;
  }, [onConsoleChange, onConsoleErrorChange]);

  // ከ Sandboxed iframe የሚላኩ console.log እና Error መልዕክቶችን መቀበያ
  useEffect(() => {
    const handleMessage = (event) => {
      const data = event.data;
      if (!data || data.type !== 'AB_SANDBOX_LOG' || data.sandboxId !== sandboxId) {
        return;
      }

      const entry = {
        id: `${Date.now()}-${Math.random()}`,
        level: data.level || 'log',
        message: String(data.message ?? ''),
      };

      const nextLogs = [...logsRef.current, entry];
      logsRef.current = nextLogs;
      setLogs(nextLogs);

      if (onConsoleChangeRef.current) {
        onConsoleChangeRef.current(
          nextLogs
            .filter((l) => l.level !== 'error')
            .map((l) => l.message)
            .join('\n')
        );
      }

      if (entry.level === 'error') {
        const nextErrors = [...errorsRef.current, entry.message];
        errorsRef.current = nextErrors;
        if (onConsoleErrorChangeRef.current) {
          onConsoleErrorChangeRef.current(nextErrors);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [sandboxId]);

  const handleEditorChange = (value) => {
    const val = value ?? '';
    let nextHtml = html;
    let nextCss = css;
    let nextJs = js;

    if (activeTab === 'html') {
      nextHtml = val;
      setHtml(val);
    } else if (activeTab === 'css') {
      nextCss = val;
      setCss(val);
    } else {
      nextJs = val;
      setJs(val);
      if (onJsDirtyChange) {
        onJsDirtyChange(val.trim().length > 0);
      }
      if (!val.trim() && onConsoleErrorChange) {
        errorsRef.current = [];
        onConsoleErrorChange([]);
      }
    }

    if (onCodeChange) {
      onCodeChange({ html: nextHtml, css: nextCss, js: nextJs });
    }
  };

  const handleRun = () => {
    logsRef.current = [];
    errorsRef.current = [];
    setLogs([]);
    if (onConsoleChange) onConsoleChange('');
    if (onConsoleErrorChange) onConsoleErrorChange([]);
    if (onJsDirtyChange) onJsDirtyChange(false);
    setPreviewDoc(buildSrcDoc(html, css, js, sandboxId));
    setRunCount((c) => c + 1);
  };

  const handleReset = () => {
    const resetHtml = initialHtml || '';
    const resetCss = initialCss || '';
    const resetJs = initialJs || '';

    setHtml(resetHtml);
    setCss(resetCss);
    setJs(resetJs);
    logsRef.current = [];
    errorsRef.current = [];
    setLogs([]);

    if (onCodeChange) {
      onCodeChange({ html: resetHtml, css: resetCss, js: resetJs });
    }
    if (onConsoleChange) onConsoleChange('');
    if (onConsoleErrorChange) onConsoleErrorChange([]);
    if (onJsDirtyChange) onJsDirtyChange(false);

    setPreviewDoc(buildSrcDoc(resetHtml, resetCss, resetJs, sandboxId));
    setRunCount((c) => c + 1);
  };

  const clearConsole = () => {
    logsRef.current = [];
    errorsRef.current = [];
    setLogs([]);
    if (onConsoleChange) onConsoleChange('');
    if (onConsoleErrorChange) onConsoleErrorChange([]);
  };

  const currentTabObj = visibleTabs.find((t) => t.id === activeTab) || visibleTabs[0];
  const currentCode = activeTab === 'html' ? html : activeTab === 'css' ? css : js;

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-xs">
      {/* Top Toolbar */}
      <div className="bg-blue-950 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-blue-900">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-yellow-400" />
          <span className="text-xs sm:text-sm font-bold tracking-tight">{title}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-100 hover:text-white bg-blue-900 hover:bg-blue-800 px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-yellow-400 hover:bg-yellow-300 text-slate-950 px-3.5 py-1.5 rounded-lg transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run Code
          </button>
        </div>
      </div>

      {/* Split Layout: Editor (Left) + Live Preview (Right) */}
      <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        {/* Editor Pane */}
        <div className="flex flex-col bg-[#1e1e1e]">
          {/* Language Tabs */}
          <div className="flex items-center bg-slate-950 border-b border-slate-800 px-2 pt-1.5 gap-1">
            {visibleTabs.map((tab) => {
              const isSelected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 text-xs font-mono font-semibold rounded-t-lg transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#1e1e1e] text-white border-t-2 border-yellow-400'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <span className={isSelected ? tab.badgeColor : ''}>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Monaco Editor */}
          <div style={{ height }}>
            <Editor
              height={height}
              language={currentTabObj.language}
              theme="vs-dark"
              value={currentCode}
              onChange={handleEditorChange}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: "'JetBrains Mono', Consolas, monospace",
                lineNumbers: 'on',
                wordWrap: 'on',
                tabSize: 2,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
              }}
            />
          </div>
        </div>

        {/* Live Preview & Console Pane */}
        <div className="flex flex-col bg-white">
          <div className="bg-blue-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-950 dark:text-white">
              <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-yellow-400" />
              <span>Live Output Preview</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              sandbox=&quot;allow-scripts&quot;
            </span>
          </div>

          {/* Sandboxed Iframe */}
          <div className="flex-1 bg-white" style={{ minHeight: '220px' }}>
            <iframe
              key={`${sandboxId}-${runCount}`}
              title="Live Code Preview"
              srcDoc={previewDoc}
              sandbox="allow-scripts"
              className="w-full h-full border-0"
              style={{ minHeight: '220px' }}
            />
          </div>

          {/* Console Output Panel */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200">
            <div className="px-3.5 py-1.5 bg-blue-950 border-b border-blue-900 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-mono text-white">
                <Terminal className="w-3.5 h-3.5 text-yellow-400" />
                <span>Console ({logs.length})</span>
              </div>
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={clearConsole}
                  className="inline-flex items-center gap-1 text-[11px] text-blue-200 hover:text-yellow-400 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>
            <div className="p-3 font-mono text-xs max-h-28 overflow-y-auto space-y-1">
              {logs.length === 0 ? (
                <p className="text-slate-500 italic">
                  Console output from console.log() will appear here...
                </p>
              ) : (
                logs.map((item) => (
                  <div
                    key={item.id}
                    className={`whitespace-pre-wrap wrap-break-word ${
                      item.level === 'error'
                        ? 'text-yellow-400 font-bold'
                        : item.level === 'warn'
                          ? 'text-yellow-300'
                          : 'text-white'
                    }`}
                  >
                    <span className="opacity-50 mr-1.5">&gt;</span>
                    {item.message}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}