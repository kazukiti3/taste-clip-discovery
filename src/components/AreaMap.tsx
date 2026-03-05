import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface Restaurant {
  id: number;
  name: string;
  area: string;
  lat: number;
  lng: number;
}

interface AreaMapProps {
  areaId: string;
  restaurants: Restaurant[];
}

const areaCenters: Record<string, { lat: number; lng: number; zoom: number }> = {
  haneda: { lat: 35.5494, lng: 139.7798, zoom: 15 },
  aomono: { lat: 35.6088, lng: 139.7407, zoom: 15 },
  oimachi: { lat: 35.6067, lng: 139.7350, zoom: 15 },
  "oimachi-izakaya": { lat: 35.6070, lng: 139.7340, zoom: 16 },
};

const AreaMap = ({ areaId, restaurants }: AreaMapProps) => {
  const center = areaCenters[areaId] || areaCenters.haneda;

  return (
    <MapContainer
      key={areaId}
      center={[center.lat, center.lng]}
      zoom={center.zoom}
      className="w-full h-full rounded-xl z-0"
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {restaurants.map((r) => (
        <Marker key={r.id} position={[r.lat, r.lng]}>
          <Popup>
            <strong>{r.name}</strong>
            <br />
            <span className="text-xs">{r.area}</span>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default AreaMap;
