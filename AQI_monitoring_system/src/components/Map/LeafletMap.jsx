import React, { useCallback, useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet-control-geocoder';
import 'leaflet-control-geocoder/dist/Control.Geocoder.css';
import MyLocation from './MyLocation';
import * as d3 from 'd3';
import L from 'leaflet';

const getColorFromAQI = (aqiValue) => {
  if (aqiValue <= 50) return '#00b050';
  if (aqiValue <= 100) return '#92d050';
  if (aqiValue <= 200) return '#ffff00';
  if (aqiValue <= 300) return '#ff9900';
  if (aqiValue <= 400) return '#ff0000';
  return '#c00000';
};

const createCustomIconWithD3 = (aqiValue, backgroundColor, Color, size = 44) => {
  const width = size;
  const height = size * 1.5;
  const svg = d3.create("svg")
    .attr("xmlns", "http://www.w3.org/2000/svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`);

  svg.append("path")
    .attr("d", `M${width * 0.8} ${height * 0.07}H${width * 0.2}c-${width * 0.07} 0-${width * 0.12} ${height * 0.04}-${width * 0.12} ${height * 0.1}v${height * 0.44}c0 ${height * 0.04} ${width * 0.07} ${height * 0.1} ${width * 0.12} ${height * 0.1}h${width * 0.15}l${width * 0.15} ${height * 0.3} ${width * 0.15}-${height * 0.3}h${width * 0.15}c${width * 0.07} 0 ${width * 0.12}-${height * 0.04} ${width * 0.12}-${height * 0.1}V${height * 0.15}c0-${height * 0.04}-${width * 0.07}-${height * 0.1}-${width * 0.12}-${height * 0.1}`)
    .attr("fill", backgroundColor);

  svg.append("text")
    .attr("x", "50%")
    .attr("y", "50%")
    .attr("text-anchor", "middle")
    .attr("dy", ".3em")
    .attr("font-size", size * 0.3)
    .attr("fill", `${Color}`)
    .attr("font-family", "Arial")
    .text(aqiValue);

  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(svg.node().outerHTML)}`,
    iconSize: [width, height],
  });
};

const SearchControl = () => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const geocoder = L.Control.Geocoder.nominatim();
    const geocoderControl = L.Control.geocoder({
      position: 'topright',
      placeholder: 'Search for location...',
      geocoder,
    })
      .on('markgeocode', (e) => {
        const { center } = e.geocode;
        L.marker(center)
          .addTo(map)
          .bindPopup(e.geocode.name)
          .openPopup();
        map.setView(center, 20);
      })
      .addTo(map);

    const geocoderElement = document.querySelector('.leaflet-control-geocoder');
    if (geocoderElement) {
  
        geocoderElement.classList.remove('bg-gray-800', 'text-white');
        geocoderElement.querySelector('input').classList.remove('bg-gray-700', 'text-white');
        geocoderElement.classList.add('bg-white', 'text-black', 'shadow-lg');
        geocoderElement.querySelector('input').classList.add('bg-white', 'text-black');
    }

    return () => map.removeControl(geocoderControl);
  }, [map]);

  return null;
};

const Leafletmap = () => {
  const [data, setData] = useState({
    aqi: "",
    latitude: "",
    longitude: "",
  });
  const [markers, setMarkers] = useState([]);

  const fetchData = async () => {
    try {
      const response = await fetch(`https://liveaqi.tech/aqi_values/get-data/`);
      const sensors = await response.json();
      setData(sensors.Bus_data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateMarkers = useCallback(() => {
    if (
      data &&
      data.latitude &&
      data.longitude &&
      !isNaN(Number(data.latitude)) &&
      !isNaN(Number(data.longitude))
    ) {
      const locationName = "Vehicle is here";
      const newMarker = {
        geocode: [Number(data.latitude), Number(data.longitude)],
        popup: `${locationName}`,
        aqiValue: data.aqi,
        backgroundColor: getColorFromAQI(data.aqi),
        Color: (data.aqi <= 100 && data.aqi >= 50) ? "#000000" : "#ffffff",
      };
      setMarkers([newMarker]);
    } else {
      setMarkers([]);
    }
  }, [data]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
      updateMarkers();
    }, 5000); // 5 seconds for less frequent updates
    return () => clearInterval(interval);
  }, [updateMarkers]);

  useEffect(() => {
    updateMarkers();
  }, [data, updateMarkers]);

  return (
   
      <section className="w-full max-w-8xl min-h-[300px] h-[50vh] sm:h-[60vh] md:h-[70vh] lg:h-[80vh] rounded-xl overflow-hidden shadow-lg p">
        <MapContainer
          className={`w-full h-full rounded-xl z-50 bg-white`}
          center={[18.5913, 73.7389]}
          zoom={13}
          zoomControl={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          dragging={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <SearchControl/>
          <MyLocation/>
          {markers.map((marker, index) => (
            <Marker
              key={index}
              position={marker.geocode}
              icon={createCustomIconWithD3(marker.aqiValue, marker.backgroundColor, marker.Color, 40)}
            >
              <Popup>{`${marker.popup}, Maharashtra`}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </section>
    
  );
};

export default Leafletmap;
// ...existing code...