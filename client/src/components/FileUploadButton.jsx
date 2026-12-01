import { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import api from '../api/axios';

export default function FileUploadButton({
  endpoint,
  accept = 'image/*',
  label = 'Upload File',
  onSuccess,
  onError,
  className = '',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post(endpoint, formData);
      if (onSuccess) {
        onSuccess(res.data);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'File upload failed. Please try again.';
      if (onError) {
        onError(msg);
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={`inline-flex items-center justify-center gap-1.5 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-cyan-500/40 text-blue-700 dark:text-cyan-300 text-xs font-bold px-3.5 py-2.5 rounded-xl disabled:opacity-60 transition cursor-pointer shrink-0 ${className}`}
      >
        {uploading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Upload className="w-3.5 h-3.5" />
            {label}
          </>
        )}
      </button>
    </>
  );
}