
import { useState, useCallback } from 'react';

interface GeolocationState {
  loading: boolean;
  location: { latitude: number; longitude: number } | null;
  error: string | null;
}

export const useGeolocation = (options?: PositionOptions) => {
  const [state, setState] = useState<GeolocationState>({
    loading: false,
    location: null,
    error: null,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState((s) => ({ ...s, error: 'La geolocalización no es compatible con tu navegador.' }));
      return;
    }

    setState((s) => ({ ...s, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          loading: false,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          error: null,
        });
      },
      (error) => {
        setState({
          loading: false,
          location: null,
          error: error.message,
        });
      },
      options
    );
  }, [options]);

  return { ...state, requestLocation };
};
