import { useEffect, useState, useCallback, useRef } from 'react';

declare global {
  interface Window {
    ymaps3: any;
  }
}

let loadPromise: Promise<void> | null = null;
let apiKey: string | null = null;

async function fetchApiKey(): Promise<string> {
  if (apiKey) return apiKey;
  
  const res = await fetch('/api/config/maps');
  const data = await res.json();
  apiKey = data.apiKey;
  return apiKey || '';
}

export function useYandexMaps() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!loadPromise) {
      loadPromise = (async () => {
        if (window.ymaps3) {
          return;
        }

        const key = await fetchApiKey();
        if (!key) {
          throw new Error('Yandex Maps API key not configured');
        }

        return new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `https://api-maps.yandex.ru/v3/?apikey=${key}&lang=ru_RU`;
          script.async = true;
          
          script.onload = async () => {
            try {
              await window.ymaps3.ready;
              resolve();
            } catch (e) {
              reject(e);
            }
          };
          
          script.onerror = () => reject(new Error('Failed to load Yandex Maps API'));
          document.head.appendChild(script);
        });
      })();
    }

    loadPromise
      .then(() => setIsLoaded(true))
      .catch((e) => setError(e));
  }, []);

  return { isLoaded, error, ymaps3: window.ymaps3 };
}

export function useYandexMapInstance(
  containerRef: React.RefObject<HTMLDivElement>,
  options: {
    center?: [number, number];
    zoom?: number;
  } = {}
) {
  const { isLoaded, error } = useYandexMaps();
  const [map, setMap] = useState<any>(null);

  const { center = [55.7558, 37.6173], zoom = 10 } = options;

  useEffect(() => {
    if (!isLoaded || !containerRef.current || map) return;

    const initMap = async () => {
      const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls } = window.ymaps3;
      const { YMapZoomControl, YMapGeolocationControl } = await window.ymaps3.import('@yandex/ymaps3-controls@0.0.1');

      const newMap = new YMap(containerRef.current, {
        location: {
          center: [center[1], center[0]],
          zoom,
        },
      });

      newMap.addChild(new YMapDefaultSchemeLayer({}));
      newMap.addChild(new YMapDefaultFeaturesLayer({}));

      const controls = new YMapControls({ position: 'right' });
      controls.addChild(new YMapZoomControl({}));
      controls.addChild(new YMapGeolocationControl({}));
      newMap.addChild(controls);

      setMap(newMap);
    };

    initMap();
  }, [isLoaded, containerRef, center, zoom, map]);

  const setCenter = useCallback((newCenter: [number, number], newZoom?: number) => {
    if (map) {
      map.setLocation({
        center: [newCenter[1], newCenter[0]],
        zoom: newZoom ?? map.location?.zoom ?? 10,
        duration: 500,
      });
    }
  }, [map]);

  return { map, isLoaded, error, setCenter };
}
