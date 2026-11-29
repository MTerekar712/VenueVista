import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * GoogleAuthButton
 * Uses Google Identity Services (GIS) to obtain a verified Google ID token
 * and passes it to onCredential(credential).
 * Renders Google's official button when VITE_GOOGLE_CLIENT_ID is configured,
 * with a clean branded fallback if GIS is still loading or not configured.
 */
export default function GoogleAuthButton({
  onCredential,
  onError,
  loading = false,
  text = 'continue_with',
  label = 'Continue with Google',
}) {
  const buttonContainerRef = useRef(null);
  const [gisReady, setGisReady] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;
    let attempts = 0;

    const initGis = () => {
      if (cancelled) return;
      if (window.google?.accounts?.id && buttonContainerRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response) => {
              if (!response?.credential) {
                onError?.('Google authentication was cancelled or failed.');
                return;
              }
              setInternalLoading(true);
              try {
                await onCredential(response.credential);
              } catch (err) {
                onError?.(err?.response?.data?.message || err?.message || 'Google authentication failed.');
              } finally {
                if (!cancelled) setInternalLoading(false);
              }
            },
          });

          buttonContainerRef.current.innerHTML = '';
          const containerWidth = Math.min(buttonContainerRef.current.offsetWidth || 360, 400);
          window.google.accounts.id.renderButton(buttonContainerRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text,
            shape: 'rectangular',
            logo_alignment: 'left',
            width: containerWidth,
          });
          setGisReady(true);
        } catch (err) {
          console.error('[GoogleAuthButton] GIS init error:', err);
          setGisReady(false);
        }
      } else if (attempts < 20) {
        attempts += 1;
        setTimeout(initGis, 250);
      }
    };

    initGis();
    return () => {
      cancelled = true;
    };
  }, [clientId, text, onCredential, onError]);

  const isBusy = loading || internalLoading;

  const handleFallbackClick = () => {
    if (!clientId) {
      onError?.('Google Sign-In is not configured yet (missing VITE_GOOGLE_CLIENT_ID).');
      return;
    }
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          onError?.('Google Sign-In popup was dismissed or blocked by the browser.');
        }
      });
    } else {
      onError?.('Google Sign-In script could not be loaded. Please check your internet connection.');
    }
  };

  return (
    <div className="w-full">
      {isBusy ? (
        <div className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-gray-200 bg-gray-50 text-dark text-sm font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>Authenticating with Google…</span>
        </div>
      ) : (
        <>
          <div
            ref={buttonContainerRef}
            className={`w-full flex justify-center ${gisReady ? 'block' : 'hidden'}`}
          />
          {!gisReady && (
            <button
              type="button"
              onClick={handleFallbackClick}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-dark text-sm font-medium transition-colors shadow-sm"
            >
              {/* Official 4-color Google G logo */}
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              <span>{label}</span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
