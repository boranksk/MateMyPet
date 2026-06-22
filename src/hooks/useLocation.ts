import { useState, useCallback } from 'react';
import * as Location from 'expo-location';

interface LocationWithCity {
  lat: number;
  lng: number;
  city: string | null;
}

export const useLocation = () => {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setError('Location permission denied');
      return null;
    }
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const coords = { lat: loc.coords.latitude, lng: loc.coords.longitude };
    setLocation(coords);
    return coords;
  }, []);

  const requestLocationWithCity = useCallback(async (): Promise<LocationWithCity | null> => {
    const coords = await requestLocation();
    if (!coords) return null;
    try {
      const [place] = await Location.reverseGeocodeAsync({ latitude: coords.lat, longitude: coords.lng });
      const city = place?.city ?? place?.subregion ?? place?.region ?? null;
      return { ...coords, city };
    } catch {
      return { ...coords, city: null };
    }
  }, [requestLocation]);

  const geocodeCity = useCallback(async (query: string): Promise<{ lat: number; lng: number } | null> => {
    const results = await Location.geocodeAsync(query);
    if (results.length === 0) return null;
    return { lat: results[0].latitude, lng: results[0].longitude };
  }, []);

  return { location, error, requestLocation, requestLocationWithCity, geocodeCity };
};
