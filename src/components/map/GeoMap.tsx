'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GeoData, GeoEntity } from '@/types/statistics.types';
import { Button, Typography } from '@mui/material';
import Link from 'next/link';

const createIcon = (color: string) =>
  L.divIcon({
    className: '',
    html: `<div style="width:12px;height:12px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });

const assemblyIcon = createIcon('#3F51B5');
const preachingIcon = createIcon('#2E7D32');
const districtIcon = createIcon('#E65100');

interface Props {
  data: GeoData;
  filter: 'all' | 'assembly' | 'preachingPoint' | 'district';
}

interface MarkerItem {
  entity: GeoEntity;
  type: 'assembly' | 'preachingPoint' | 'district';
  href: string;
}

const DEFAULT_LAT = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT ?? '3.848');
const DEFAULT_LNG = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG ?? '11.502');
const DEFAULT_ZOOM = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_ZOOM ?? '7');

function FitBounds({ markers }: { markers: MarkerItem[] }) {
  const map = useMap();
  useEffect(() => {
    if (!markers.length) return;
    const validPoints = markers
      .map((m) => [m.entity.latitude, m.entity.longitude] as [number, number])
      .filter(([lat, lng]) => lat !== 0 && lng !== 0);
    if (!validPoints.length) return;
    const bounds = L.latLngBounds(validPoints);
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers.length]);
  return null;
}

const hasValidCoords = (e: GeoEntity) =>
  typeof e.latitude === 'number' && typeof e.longitude === 'number' &&
  e.latitude !== 0 && e.longitude !== 0 &&
  Math.abs(e.latitude) <= 90 && Math.abs(e.longitude) <= 180;

export default function GeoMap({ data, filter }: Props) {
  const markers: MarkerItem[] = [
    ...(filter === 'all' || filter === 'assembly'
      ? data.assemblies.filter(hasValidCoords).map((e) => ({ entity: e, type: 'assembly' as const, href: `/assemblies/${e.id}` }))
      : []),
    ...(filter === 'all' || filter === 'preachingPoint'
      ? data.preachingPoints.filter(hasValidCoords).map((e) => ({ entity: e, type: 'preachingPoint' as const, href: `/preaching-points/${e.id}` }))
      : []),
    ...(filter === 'all' || filter === 'district'
      ? data.districts.filter(hasValidCoords).map((e) => ({ entity: { ...e, address: undefined }, type: 'district' as const, href: `/districts/${e.id}` }))
      : []),
  ];

  const getIcon = (type: MarkerItem['type']) => {
    if (type === 'assembly') return assemblyIcon;
    if (type === 'preachingPoint') return preachingIcon;
    return districtIcon;
  };

  return (
    <MapContainer center={[DEFAULT_LAT, DEFAULT_LNG]} zoom={DEFAULT_ZOOM} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        url={process.env.NEXT_PUBLIC_MAP_TILE_URL ?? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <FitBounds markers={markers} />
      {markers.map(({ entity, type, href }) => (
        <Marker key={`${type}-${entity.id}`} position={[entity.latitude, entity.longitude]} icon={getIcon(type)}>
          <Popup>
            <Typography variant="subtitle2" fontWeight={700}>{entity.name}</Typography>
            {entity.address && <Typography variant="caption" display="block">{entity.address}</Typography>}
            <Button component={Link} href={href} size="small" sx={{ mt: 0.5, p: 0 }}>
              Voir le détail →
            </Button>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
