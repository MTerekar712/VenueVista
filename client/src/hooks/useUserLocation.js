import { useState, useCallback } from 'react';

export default function useUserLocation(initialCoords = null) {
  const [coords, setCoords] = useState(initialCoords);
  const [status, setStatus] = useState(initialCoords ? 'success' : 'idle'); // 'idle' | 'locating' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const requestLocation = useCallback((onSuccess) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('error');
      setErrorMessage('Geolocation is not supported by your browser. Please select a location manually.');
      return;
    }

    setStatus('locating');
    setErrorMessage('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        setCoords(nextCoords);
        setStatus('success');
        setErrorMessage('');
        if (typeof onSuccess === 'function') {
          onSuccess(nextCoords);
        }
      },
      (err) => {
        setStatus('error');
        setCoords(null);
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setErrorMessage('Location permission was denied. You can still search or select a location manually.');
            break;
          case err.POSITION_UNAVAILABLE:
            setErrorMessage('Location information is currently unavailable. Please select a location manually.');
            break;
          case err.TIMEOUT:
            setErrorMessage('Location request timed out. Please try again or select a location manually.');
            break;
          default:
            setErrorMessage('Unable to detect your location. Please select a location manually.');
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, []);

  const clearLocation = useCallback(() => {
    setCoords(null);
    setStatus('idle');
    setErrorMessage('');
  }, []);

  return {
    coords,
    status,
    errorMessage,
    isLocating: status === 'locating',
    hasLocation: Boolean(coords && coords.lat != null && coords.lng != null),
    requestLocation,
    clearLocation,
    setCoords,
  };
}
