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
  rating?: number;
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
      
      const gemColor = marker.isPremium 
        ? { primary: '#f97316', secondary: '#fb923c', tertiary: '#fdba74' }
        : { primary: '#0d9488', secondary: '#14b8a6', tertiary: '#5eead4' };
      
      const selectedColor = { primary: '#8b5cf6', secondary: '#a78bfa', tertiary: '#c4b5fd' };
      const colors = isSelected ? selectedColor : gemColor;
      
      const size = isSelected ? 44 : 36;
      const halfSize = size / 2;
      
      const gemSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="overflow:visible;">
          <defs>
            <linearGradient id="gemGrad${marker.id}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${colors.tertiary}"/>
              <stop offset="50%" stop-color="${colors.secondary}"/>
              <stop offset="100%" stop-color="${colors.primary}"/>
            </linearGradient>
          </defs>
          <g transform="translate(12, 12)">
            <polygon points="0,-10 8,-3 5,8 -5,8 -8,-3" fill="url(#gemGrad${marker.id})" stroke="${colors.primary}" stroke-width="1"/>
            <polygon points="0,-10 8,-3 0,0 -8,-3" fill="${colors.tertiary}" opacity="0.6"/>
            <polygon points="-8,-3 0,0 -5,8" fill="${colors.secondary}" opacity="0.8"/>
            <polygon points="8,-3 0,0 5,8" fill="${colors.primary}" opacity="0.9"/>
            <polygon points="0,0 5,8 -5,8" fill="${colors.primary}" opacity="0.7"/>
            <ellipse cx="-3" cy="-5" rx="2" ry="1.5" fill="white" opacity="0.6"/>
          </g>
        </svg>
      `;
      
      const displayRating = marker.rating !== undefined ? marker.rating.toFixed(1) : '';
      const labelHtml = marker.title ? `
        <div style="
          position: absolute;
          left: ${size + 4}px;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.95);
          padding: 2px 6px;
          border-radius: 4px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
          white-space: nowrap;
          font-size: 11px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          pointer-events: none;
        ">
          <div style="font-weight: 600; color: #1f2937; max-width: 120px; overflow: hidden; text-overflow: ellipsis;">${marker.title}</div>
          ${displayRating ? `<div style="color: #6b7280; display: flex; align-items: center; gap: 2px;"><span style="color: #f59e0b;">★</span> ${displayRating}</div>` : ''}
        </div>
      ` : '';
      
      const iconLayout = ymaps.templateLayoutFactory.createClass(
        `<div style="cursor:pointer; position: relative;">${gemSvg}${labelHtml}</div>`
      );
      
      const placemark = new ymaps.Placemark(
        [marker.latitude, marker.longitude],
        {
          balloonContentHeader: marker.title || '',
          balloonContentBody: marker.description || '',
          hintContent: marker.title ? (marker.isPremium ? `⬥ ${marker.title} (Премиум)` : marker.title) : '',
        },
        {
          iconLayout: iconLayout,
          iconShape: {
            type: 'Rectangle',
            coordinates: [[-halfSize, -halfSize], [halfSize, halfSize]],
          },
          iconOffset: [-halfSize, -halfSize],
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
