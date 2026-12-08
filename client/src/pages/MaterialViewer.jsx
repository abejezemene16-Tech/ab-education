import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  FileText,
  AlertCircle,
  Loader2,
  BookOpen,
  RefreshCw,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import api from '../api/axios';

const detectFileKind = (fileType, fileUrl) => {
  const type = (fileType || '').toLowerCase();
  const cleanUrl = (fileUrl || '').toLowerCase().split('?')[0];

  if (type === 'image' || /\.(png|jpe?g|gif|webp|svg|bmp)$/.test(cleanUrl)) {
    return 'image';
  }
  if (type === 'pdf' || cleanUrl.endsWith('.pdf')) {
    return 'pdf';
  }
  if (
    ['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx'].includes(type) ||
    /\.(pptx?|docx?|xlsx?)$/.test(cleanUrl)
  ) {
    return 'office';
  }
  if (type === 'txt' || cleanUrl.endsWith('.txt')) {
    return 'text';
  }
  return 'other';
};

const buildPdfUrl = (url) => {
  if (!url) return '';
  return url.includes('#') ? url : `${url}#view=FitH&navpanes=0`;
};

export default function MaterialViewer() {
  const { materialId } = useParams();
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [useGoogleViewer, setUseGoogleViewer] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadMaterial = async () => {
      try {
        const res = await api.get(`/lessons/materials/${materialId}`);
        if (!isMounted) return;
        setMaterial(res.data.material);
        setError('');
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load this study material. Please check your enrollment.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadMaterial();

    return () => {
      isMounted = false;
    };
  }, [materialId]);

  useEffect(() => {
    if (material?.title) {
      document.title = `${material.title} — AB Education`;
    }
    return () => {
      document.title = 'AB Education — Interactive Coding Platform';
    };
  }, [material]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const handleDownload = async () => {
    if (!material?.file_url) return;
    setDownloading(true);
    try {
      const response = await fetch(material.file_url);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const ext =
        material.file_type && material.file_type !== 'image' ? `.${material.file_type}` : '';
      const safeName =
        material.title.replace(/[^a-zA-Z0-9._-\s]/g, '').trim() || 'ab-education-material';
      const fileName =
        ext && !safeName.toLowerCase().endsWith(ext.toLowerCase()) ? `${safeName}${ext}` : safeName;

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(material.file_url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-yellow-400" />
        <span>Loading study material...</span>
      </div>
    );
  }

  if (error || !material) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-400/20 text-yellow-700 dark:text-yellow-400">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Material Unavailable</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {error || 'Study material not found.'}
        </p>
        <Link
          to="/courses"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition"
        >
          Browse Courses
        </Link>
      </div>
    );
  }

  const kind = detectFileKind(material.file_type, material.file_url);
  const encodedUrl = encodeURIComponent(material.file_url);

  const iframeSrc =
    kind === 'office'
      ? useGoogleViewer
        ? `https://docs.google.com/gview?url=${encodedUrl}&embedded=true`
        : `https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`
      : kind === 'pdf'
        ? useGoogleViewer
          ? `https://docs.google.com/gview?url=${encodedUrl}&embedded=true`
          : buildPdfUrl(material.file_url)
        : material.file_url;

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-white dark:bg-slate-950'
          : 'flex-1 min-h-0 w-full flex flex-col bg-white dark:bg-slate-950'
      }
    >
      {/* Compact Edge-to-Edge Reader Toolbar */}
      <div className="shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="h-1 w-full bg-yellow-400" />
        <div className="px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Link
              to={`/courses/${material.course_id}/lessons/${material.lesson_id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-yellow-400 hover:bg-blue-50 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded-lg transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to Lesson</span>
            </Link>

            <span className="text-slate-300 dark:text-slate-700">|</span>

            <div className="min-w-0 flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                {material.title}
              </h1>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-yellow-400 text-slate-950 shrink-0">
                {material.file_type || kind}
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                <BookOpen className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-yellow-400" />
                {material.course_title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {(kind === 'pdf' || kind === 'office') && (
              <button
                type="button"
                onClick={() => setUseGoogleViewer((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                title="Switch preview engine if the document doesn't render"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {useGoogleViewer ? 'Default Viewer' : 'Alt Preview'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
              title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Full Screen Reader'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Exit Full</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Full Screen</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{downloading ? 'Saving...' : 'Download'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Edge-to-Edge Full-Height Document / Media Viewer */}
      <div className="flex-1 min-h-0 w-full flex flex-col bg-slate-100 dark:bg-slate-950">
        {kind === 'image' ? (
          <div className="flex-1 min-h-0 overflow-auto p-4 flex items-center justify-center">
            <img
              src={material.file_url}
              alt={material.title}
              className="max-h-full max-w-full rounded-lg shadow-md object-contain"
            />
          </div>
        ) : kind === 'pdf' || kind === 'office' || kind === 'text' ? (
          <iframe
            key={iframeSrc}
            src={iframeSrc}
            title={material.title}
            className="w-full flex-1 min-h-0 bg-white border-0 block"
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
            <FileText className="w-12 h-12 text-blue-600 dark:text-yellow-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{material.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Preview is not available for this file format directly in the browser. Click below to
              download it.
            </p>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download File
            </button>
          </div>
        )}
      </div>
    </div>
  );
}