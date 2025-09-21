import React, { useCallback, useRef, useEffect } from 'react';
import { useMap } from "react-leaflet";
import L from 'leaflet';
import { CiLocationOn } from 'react-icons/ci';
import { useMapContext } from '../../context/MapContext';
import ReactDOMServer from 'react-dom/server';
import { latLngToCell, cellToBoundary } from 'h3-js';

const MyLocation = () => {
  const { radius } = useMapContext();
  const map = useMap();

  const locationMarker = useRef(null);
  const locationHex = useRef(null);

  const handleSuccess = useCallback((pos) => {
    const { latitude, longitude } = pos.coords;
    const latLng = [latitude, longitude];

    // Validate coordinates for H3
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      console.warn('Invalid coordinates for H3:', latLng);
      return;
    }

    // Update marker
    if (locationMarker.current) {
      locationMarker.current.setLatLng(latLng);
      locationMarker.current.getPopup().setContent('You are here').openOn(map);
    } else {
      const iconSvg = ReactDOMServer.renderToString(<CiLocationOn size={32} color="blue" />);
      const customIcon = L.divIcon({
        className: '',
        html: iconSvg,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });

      locationMarker.current = L.marker(latLng, { icon: customIcon })
        .addTo(map)
        .bindPopup('You are here');
      locationMarker.current.openPopup();
    }

    // Remove previous hexagon
    if (locationHex.current) {
      map.removeLayer(locationHex.current);
    }

    // Create H3 hexagon around user
    const h3Index = latLngToCell(latitude, longitude, 8); // resolution can be adjusted
    const boundary = cellToBoundary(h3Index); 
    const latLngBoundary = boundary.map(([lng, lat]) => [lat, lng]);

    locationHex.current = L.polygon(latLngBoundary, {
      color: 'blue',
      weight: 2,
      fillColor: '#00b0ff',
      fillOpacity: 0.3,
    }).addTo(map);

    map.setView(latLng, map.getZoom());

  }, [map]);

  const handleError = useCallback((err) => {
    if (err.code === 1) alert('Please allow Geolocation access.');
    else alert('Cannot get current location.');
  }, []);

  const fetchLocation = useCallback(() => {
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, { enableHighAccuracy: true });
  }, [handleSuccess, handleError]);

  useEffect(() => {
    if (!map) return;
    const intervalId = setInterval(fetchLocation, 5000);

    return () => {
      clearInterval(intervalId);
      if (locationHex.current) map.removeLayer(locationHex.current);
    };
  }, [map, fetchLocation]);

  return null;
};

export default MyLocation;
