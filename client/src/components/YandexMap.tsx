import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { useYandexMaps } from '@/hooks/use-yandex-maps';

interface MapMarker {
  id: number | string;
  latitude: number;
  longitude: number;
  title?: string;
  description?: string;
  onClick?: () => void;
  isPremium?: boolean;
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
  const { isLoaded, error, ymaps } = useYandexMaps();
  const [map, setMap] = useState<any>(null);
  const markersRef = useRef<any[]>([]);
  const mapInitialized = useRef(false);

  useEffect(() => {
    if (!isLoaded || !containerRef.current || mapInitialized.current) return;

    mapInitialized.current = true;

    const newMap = new ymaps.Map(containerRef.current, {
      center: [center[0], center[1]],
      zoom: zoom,
      controls: showControls ? ['zoomControl', 'geolocationControl', 'fullscreenControl'] : [],
    });

    if (onMapClick) {
      newMap.events.add('click', (e: any) => {
        const coords = e.get('coords');
        onMapClick([coords[0], coords[1]]);
      });
    }

    setMap(newMap);

    return () => {
      if (newMap) {
        newMap.destroy();
      }
      mapInitialized.current = false;
    };
  }, [isLoaded, ymaps]);

  useEffect(() => {
    if (!map || !ymaps) return;

    markersRef.current.forEach(m => {
      map.geoObjects.remove(m);
    });
    markersRef.current = [];

    markers.forEach((marker) => {
      const isSelected = selectedMarkerId === marker.id;
      
      let preset = 'islands#blueDotIcon';
      if (isSelected) {
        preset = 'islands#violetDotIcon';
      } else if (marker.isPremium) {
        preset = 'islands#orangeDotIcon';
      }
      
      const placemark = new ymaps.Placemark(
        [marker.latitude, marker.longitude],
        {
          balloonContentHeader: marker.title || '',
          balloonContentBody: marker.description || '',
          hintContent: marker.title ? (marker.isPremium ? `${marker.title} ★` : marker.title) : '',
        },
        {
          preset,
          draggable: draggableMarker,
        }
      );

      placemark.events.add('click', () => {
        marker.onClick?.();
        onMarkerClick?.(marker);
      });

      if (draggableMarker) {
        placemark.events.add('dragend', () => {
          const coords = placemark.geometry.getCoordinates();
          onMarkerDrag?.([coords[0], coords[1]]);
        });
      }

      map.geoObjects.add(placemark);
      markersRef.current.push(placemark);
    });
  }, [map, ymaps, markers, onMarkerClick, draggableMarker, onMarkerDrag, selectedMarkerId]);

  useEffect(() => {
    if (map && center) {
      map.setCenter([center[0], center[1]], zoom, {
        duration: 300,
      });
    }
  }, [center, zoom]);

  useImperativeHandle(ref, () => ({
    setCenter: (newCenter: [number, number], newZoom?: number) => {
      if (map) {
        map.setCenter([newCenter[0], newCenter[1]], newZoom ?? zoom, {
          duration: 300,
        });
      }
    },
    getMap: () => map,
  }), [map, zoom]);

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

  return <div ref={containerRef} className={className} />;
});

YandexMap.displayName = 'YandexMap';
