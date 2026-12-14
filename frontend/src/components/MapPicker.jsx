import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const CENTRO_IQUITOS = [-3.74912, -73.2478];

const pinIcon = L.divIcon({
  className: 'pin-icon',
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42" aria-hidden="true">
    <path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 26 16 26s16-14 16-26C32 7.2 24.8 0 16 0z" fill="#9a3412"/>
    <circle cx="16" cy="16" r="6" fill="#fff"/>
  </svg>`,
  iconSize: [32, 42],
  iconAnchor: [16, 42],
});

function ClickCatcher({ onChange }) {
  useMapEvents({
    click(event) {
      onChange({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo([target.lat, target.lng], target.zoom ?? 16, { duration: 0.7 });
  }, [target, map]);
  return null;
}

export default function MapPicker({ position, onChange, flyTarget }) {
  return (
    <div className="h-72 overflow-hidden rounded-2xl border border-[#e4dccf] sm:h-80">
      <MapContainer center={CENTRO_IQUITOS} zoom={14} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickCatcher onChange={onChange} />
        <FlyTo target={flyTarget} />
        {position && <Marker position={[position.lat, position.lng]} icon={pinIcon} />}
      </MapContainer>
    </div>
  );
}
