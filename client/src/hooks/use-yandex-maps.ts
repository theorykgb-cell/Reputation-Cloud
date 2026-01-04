import { useEffect, useState, useCallback } from 'react';

declare global {
  interface Window {
    ymaps: any;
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
        if (window.ymaps) {
          await window.ymaps.ready();
          return;
        }

        const key = await fetchApiKey();
        if (!key) {
          throw new Error('Yandex Maps API key not configured');
        }

        return new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `https://api-maps.yandex.ru/2.1/?apikey=${key}&lang=ru_RU`;
          script.async = true;
          
          script.onload = () => {
            window.ymaps.ready(() => {
              resolve();
            });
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

  return { isLoaded, error, ymaps: window.ymaps };
}
