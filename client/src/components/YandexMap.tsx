import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useYandexMaps } from '@/hooks/use-yandex-maps';

interface MapMarker {
  id: number | string;
  latitude: number;
  longitude: number;
  title?: string;
  description?: string;
  onClick?: () => void;
}

interface YandexMapProps {
  center?: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  onMarkerClick?: (marker: MapMarker) => void;
  onMapClick?: (coords: [number, number]) => void;
  className?: string;
  showControls?: boolean;
  draggableMarker?: boolean;
  onMarkerDrag?: (coords: [number, number]) => void;
  selectedMarkerId?: number | string | null;
}

export interface YandexMapRef {
  setCenter: (center: [number, number], zoom?: number) => void;
  getMap: () => any;
}

export const YandexMap = forwardRef<YandexMapRef, YandexMapProps>(({
  center = [55.7558, 37.6173],
  zoom = 10,
  markers = [],
  onMarkerClick,
  onMapClick,
  className = '',
  showControls = true,
  draggableMarker = false,
  onMarkerDrag,
  selectedMarkerId,
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isLoaded, error } = useYandexMaps();
  const [map, setMap] = useState<any>(null);
  const [markerLayer, setMarkerLayer] = useState<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!isLoaded || !containerRef.current || map) return;

    const initMap = async () => {
      const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls, YMapListener } = window.ymaps3;

      const newMap = new YMap(containerRef.current, {
        location: {
          center: [center[1], center[0]],
          zoom,
        },
      });

      newMap.addChild(new YMapDefaultSchemeLayer({}));
      const featuresLayer = new YMapDefaultFeaturesLayer({});
      newMap.addChild(featuresLayer);

      if (showControls) {
        try {
          const { YMapZoomControl, YMapGeolocationControl } = await window.ymaps3.import('@yandex/ymaps3-controls@0.0.1');
          const controls = new YMapControls({ position: 'right' });
          controls.addChild(new YMapZoomControl({}));
          controls.addChild(new YMapGeolocationControl({}));
          newMap.addChild(controls);
        } catch (e) {
          console.warn('Could not load map controls');
        }
      }

      if (onMapClick) {
        const listener = new YMapListener({
          layer: 'any',
          onClick: (object: any, event: any) => {
            if (!object) {
              const coords = event.coordinates;
              onMapClick([coords[1], coords[0]]);
            }
          },
        });
        newMap.addChild(listener);
      }

      setMap(newMap);
      setMarkerLayer(featuresLayer);
    };

    initMap();
  }, [isLoaded, center, zoom, showControls, onMapClick, map]);

  useEffect(() => {
    if (!map || !isLoaded || markers.length === 0) return;

    const updateMarkers = async () => {
      const { YMapMarker } = window.ymaps3;

      markersRef.current.forEach(m => {
        try {
          map.removeChild(m);
        } catch (e) {}
      });
      markersRef.current = [];

      markers.forEach((marker) => {
        const element = document.createElement('div');
        element.className = 'yandex-marker';
        element.innerHTML = `
          <div class="marker-pin ${selectedMarkerId === marker.id ? 'marker-selected' : ''}">
            <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 0C7.164 0 0 7.164 0 16c0 12 16 24 16 24s16-12 16-24c0-8.836-7.164-16-16-16z" fill="currentColor"/>
              <circle cx="16" cy="16" r="6" fill="white"/>
            </svg>
          </div>
        `;

        element.addEventListener('click', (e) => {
          e.stopPropagation();
          marker.onClick?.();
          onMarkerClick?.(marker);
        });

        const yMarker = new YMapMarker(
          {
            coordinates: [marker.longitude, marker.latitude],
            draggable: draggableMarker,
            onDragEnd: draggableMarker ? (coords: [number, number]) => {
              onMarkerDrag?.([coords[1], coords[0]]);
            } : undefined,
          },
          element
        );

        map.addChild(yMarker);
        markersRef.current.push(yMarker);
      });
    };

    updateMarkers();
  }, [map, isLoaded, markers, onMarkerClick, draggableMarker, onMarkerDrag, selectedMarkerId]);

  const setMapCenter = useCallback((newCenter: [number, number], newZoom?: number) => {
    if (map) {
      map.setLocation({
        center: [newCenter[1], newCenter[0]],
        zoom: newZoom ?? zoom,
        duration: 500,
      });
    }
  }, [map, zoom]);

  useImperativeHandle(ref, () => ({
    setCenter: setMapCenter,
    getMap: () => map,
  }), [setMapCenter, map]);

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-muted ${className}`}>
        <p className="text-muted-foreground">Ошибка загрузки карты</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className={`flex items-center justify-center bg-muted ${className}`}>
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <>
      <div ref={containerRef} className={className} />
      <style>{`
        .yandex-marker {
          cursor: pointer;
          transform: translate(-50%, -100%);
        }
        .marker-pin {
          color: hsl(var(--primary));
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
          transition: transform 0.2s ease, color 0.2s ease;
        }
        .marker-pin:hover {
          transform: scale(1.1);
        }
        .marker-selected {
          color: hsl(var(--accent));
          transform: scale(1.15);
        }
      `}</style>
    </>
  );
});

YandexMap.displayName = 'YandexMap';
