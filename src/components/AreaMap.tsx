interface AreaMapProps {
  areaId: string;
}

const areaCenters: Record<string, { lat: number; lng: number; zoom: number }> = {
  haneda: { lat: 35.5494, lng: 139.7798, zoom: 15 },
  aomono: { lat: 35.6088, lng: 139.7407, zoom: 15 },
  oimachi: { lat: 35.6067, lng: 139.7350, zoom: 15 },
  "oimachi-izakaya": { lat: 35.6070, lng: 139.7340, zoom: 16 },
};

const AreaMap = ({ areaId }: AreaMapProps) => {
  const center = areaCenters[areaId] || areaCenters.haneda;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${center.lng - 0.008}%2C${center.lat - 0.005}%2C${center.lng + 0.008}%2C${center.lat + 0.005}&layer=mapnik&marker=${center.lat}%2C${center.lng}`;

  return (
    <iframe
      key={areaId}
      title="エリアマップ"
      src={src}
      className="w-full h-full rounded-xl border-0"
      loading="lazy"
    />
  );
};

export default AreaMap;
