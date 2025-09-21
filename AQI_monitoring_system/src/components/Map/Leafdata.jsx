import React, { useCallback, useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMap, Polygon } from "react-leaflet";
import { Icon } from "leaflet";
import "leaflet-control-geocoder";
import "leaflet-control-geocoder/dist/Control.Geocoder.css";
import {latLngToCell,cellToBoundary} from 'h3-js';
import * as d3 from "d3";import MyLocation from "./MyLocation";
// Function to determine color based on AQI value
const getColorFromAQI = (aqiValue) => {
  if (aqiValue <= 50) return "#00b050";
  if (aqiValue <= 100) return "#92d050";
  if (aqiValue <= 200) return "#ffff00";
  if (aqiValue <= 300) return "#ff9900";
  if (aqiValue <= 400) return "#ff0000";
  return "#c00000";
};

// Function to create custom SVG icon using D3
const createCustomIconWithD3 = (aqiValue, backgroundColor, color, size = 44) => {
  const width = size;
  const height = size * 1.5;

  const svg = d3
    .create("svg")
    .attr("xmlns", "http://www.w3.org/2000/svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`);

  svg
    .append("path")
    .attr(
      "d",
      `M${width * 0.8} ${height * 0.07}H${width * 0.2}c-${width * 0.07} 0-${width * 0.12} ${height * 0.04}-${width * 0.12} ${height * 0.1}v${height * 0.44}c0 ${height * 0.04} ${width * 0.07} ${height * 0.1} ${width * 0.12} ${height * 0.1}h${width * 0.15}l${width * 0.15} ${height * 0.3} ${width * 0.15}-${height * 0.3}h${width * 0.15}c${width * 0.07} 0 ${width * 0.12}-${height * 0.04} ${width * 0.12}-${height * 0.1}V${height * 0.15}c0-${height * 0.04}-${width * 0.07}-${height * 0.1}-${width * 0.12}-${height * 0.1}`
    )
    .attr("fill", backgroundColor);

  svg
    .append("text")
    .attr("x", "50%")
    .attr("y", "50%")
    .attr("text-anchor", "middle")
    .attr("dy", ".3em")
    .attr("font-size", size * 0.3)
    .attr("fill", color)
    .attr("font-family", "Arial")
    .text(aqiValue);

  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(svg.node().outerHTML)}`,
    iconSize: [width, height],
  });
};

// Component to add search control
const SearchControl = () => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const geocoder = L.Control.Geocoder.nominatim();
    const geocoderControl = L.Control.geocoder({
      position: "topright",
      placeholder: "Search for location...",
      geocoder,
    })
      .on("markgeocode", (e) => {
        const { center } = e.geocode;
        L.marker(center).addTo(map).bindPopup(e.geocode.name).openPopup();
        map.setView(center, 20);
      })
      .addTo(map);

    return () => map.removeControl(geocoderControl);
  }, [map]);

  return null;
};

// Main Leafdata component
const Leafdata = () => {
  const [buses, setBuses] = useState([]);

  // Fetch bus data from backend
const fetchBusesData = useCallback(async () => {
  try {
    const response = await fetch("http://localhost:3000/all-buses");
    const data = await response.json();

    // pick only the last record from each bus array
    const latestBusData = Object.entries(data).map(([busId, readings]) => {
      const lastReading = readings[readings.length - 1]; // take last element
      return {
        busId,
        latitude: Number(lastReading.lat),
        longitude: Number(lastReading.long),
        aqi: lastReading.aqi,
        pm25: lastReading.pm25,
        pm10: lastReading.pm10,
        timestamp: lastReading.timestamp || Date.now(),
      };
    });

    setBuses(latestBusData);
  } catch (error) {
    console.error("Error fetching buses data:", error);
  }
}, []);

  useEffect(() => {
    fetchBusesData();
    const interval = setInterval(fetchBusesData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [fetchBusesData]);

  return (
    <div className="flex w-full">
      <MapContainer
        className="h-[60vh] sm:h-[70vh] md:h-[80vh] lg:h-[80vh] w-full rounded-[4%] z-50"
        center={[18.5913, 73.7389]}
        zoom={11}
        zoomControl={true}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        dragging={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <SearchControl />
        <MyLocation />
        {/* Render markers dynamically for each bus */}
        {buses.map((bus) => {
  const h3Index = latLngToCell(bus.latitude, bus.longitude, 6);
  const boundary = cellToBoundary(h3Index);
  const latLngBoundary = boundary.map(([lng, lat]) => [lat, lng]);

  return (
    <React.Fragment key={bus.busId}>
      <Marker className="border-2 border-black"
        position={[bus.latitude, bus.longitude]}
        icon={createCustomIconWithD3(
          bus.aqi,
          getColorFromAQI(bus.aqi),
          bus.aqi >= 101 && bus.aqi <= 200 ? "#000000" : "#ffffff",
          40
        )}
      >
        <Popup>
          <div>
            <strong>{bus.busId}</strong>
            <br />
            AQI: {bus.aqi}
            <br />
            PM2.5: {bus.pm25}, PM10: {bus.pm10}
            <br />
            Lat: {bus.latitude}, Lng: {bus.longitude}
            <br />
            Timestamp: {new Date(bus.timestamp).toLocaleString()}
          </div>
        </Popup>
      </Marker>

      <Polygon
        positions={latLngBoundary}
        pathOptions={{
          color: "black",
          weight: 4,
          fillColor: getColorFromAQI(bus.aqi),
          fillOpacity: 1,
        }}
      />
    </React.Fragment>
  );
})}

      </MapContainer>
    </div>
  );
};

export default Leafdata;
