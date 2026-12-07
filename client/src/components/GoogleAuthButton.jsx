import { useEffect, useRef, useState } from 'react';

const GOOGLE_SCRIPT_ID = 'google-identity-services-sdk';
const GOOGLE_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

function GoogleLogoSvg() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function GoogleAuthButton({
  mode = 'signin',
  disabled = false,
  onCredential,
  onError,
}) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const buttonRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);
  const [sdkReady, setSdkReady] = useState(() =>
    Boolean(typeof window !== 'undefined' && window.google?.accounts?.id)
  );

  useEffect(() => {
    onCredentialRef.current = onCredential;
    onErrorRef.current = onError;
  }, [onCredential, onError]);

  useEffect(() => {
    if (!clientId) return undefined;

    const renderOfficialButton = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) {
            onCredentialRef.current?.(response.credential);
          } else {
            onErrorRef.current?.('Google Sign-In did not return a valid token.');
          }
        },
      });

      buttonRef.current.innerHTML = '';
      const containerWidth = Math.min(380, Math.max(260, buttonRef.current.offsetWidth || 360));

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        type: 'standard',
        shape: 'rectangular',
        text: mode === 'signup' ? 'signup_with' : 'signin_with',
        logo_alignment: 'center',
        width: containerWidth,
      });
    };

    if (window.google?.accounts?.id) {
      renderOfficialButton();
      return undefined;
    }

    let script = document.getElementById(GOOGLE_SCRIPT_ID);
    const handleLoad = () => {
      setSdkReady(true);
      renderOfficialButton();
    };
    const handleError = () => {
      onErrorRef.current?.('Unable to load Google Sign-In script. Check your internet connection.');
    };

    if (!script) {
      script = document.createElement('script');
      script.id = GOOGLE_SCRIPT_ID;
      script.src = GOOGLE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);

    return () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
    };
  }, [clientId, mode]);

  // VITE_GOOGLE_CLIENT_ID ገና ካልተሞላ የሚታይ Fallback Button (ትክክለኛ Google Icon + Text)
  if (!clientId) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          onErrorRef.current?.(
            'Google Sign-In is not configured yet. Please add VITE_GOOGLE_CLIENT_ID to client/.env.'
          )
        }
        className="w-full inline-flex items-center justify-center gap-3 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-100 font-semibold text-sm py-2.5 px-4 rounded-xl transition cursor-pointer disabled:opacity-60"
      >
        <GoogleLogoSvg />
        <span>{mode === 'signup' ? 'Sign up with Google' : 'Sign in with Google'}</span>
      </button>
    );
  }

  return (
    <div className={disabled ? 'pointer-events-none opacity-60' : ''}>
      <div ref={buttonRef} className="w-full flex justify-center min-h-11" />
      {!sdkReady && (
        <div className="w-full inline-flex items-center justify-center gap-3 bg-white border border-slate-300 text-slate-600 font-semibold text-sm py-2.5 px-4 rounded-xl">
          <GoogleLogoSvg />
          <span>Loading Google Sign-In...</span>
        </div>
      )}
    </div>
  );
}