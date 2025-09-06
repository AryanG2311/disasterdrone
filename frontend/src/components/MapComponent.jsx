import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom casualty marker icon - Red marker
const casualtyIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#dc2626" width="28" height="28">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `),
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

// Selected location marker icon - Blue marker
const selectedIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#2563eb" width="32" height="32">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

function MapClickHandler({ onMapClick, isAssessmentActive }) {
  useMapEvents({
    click: (e) => {
      if (!isAssessmentActive) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

function MapComponent({ 
  center, 
  onMapClick, 
  selectedLocation, 
  casualties, 
  isAssessmentActive = false 
}) {
  const mapRef = useRef(null);

  // Log casualties for debugging
  useEffect(() => {
    if (casualties && casualties.length > 0) {
      console.log(`🗺️ Rendering ${casualties.length} casualty markers:`, casualties);
      casualties.forEach((casualty, index) => {
        console.log(`  Casualty ${index + 1}: ID=${casualty.id}, Lat=${casualty.lat}, Lng=${casualty.lng}`);
      });
    }
  }, [casualties]);

  useEffect(() => {
    if (mapRef.current && center && center[0] !== 0 && center[1] !== 0) {
      mapRef.current.setView(center, 15);
    }
  }, [center]);

  // Auto-fit bounds when casualties are loaded
  useEffect(() => {
    if (mapRef.current && casualties && casualties.length > 0) {
      const allPoints = [];
      
      // Add all casualty points
      casualties.forEach(casualty => {
        allPoints.push([casualty.lat, casualty.lng]);
      });
      
      // Add selected location
      if (selectedLocation) {
        allPoints.push([selectedLocation.lat, selectedLocation.lng]);
      }
      
      if (allPoints.length > 0) {
        try {
          const bounds = L.latLngBounds(allPoints);
          mapRef.current.fitBounds(bounds, { 
            padding: [30, 30],
            maxZoom: 16 
          });
        } catch (error) {
          console.warn('Error fitting bounds:', error);
        }
      }
    }
  }, [casualties, selectedLocation]);

  return (
    <div className="h-[600px] w-full rounded-lg overflow-hidden shadow-lg border">
      <MapContainer
        ref={mapRef}
        center={[20, 0]}
        zoom={3}
        className="h-full w-full"
        worldCopyJump={true}
        zoomControl={true}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        dragging={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          minZoom={2}
        />
        
        <MapClickHandler 
          onMapClick={onMapClick} 
          isAssessmentActive={isAssessmentActive}
        />
        
        {/* Selected location marker (Blue) */}
        {selectedLocation && (
          <Marker
            position={[selectedLocation.lat, selectedLocation.lng]}
            icon={selectedIcon}
            draggable={false}
          >
            <Popup>
              <div className="text-center min-w-[150px]">
                <strong className="text-blue-800">📍 Assessment Area</strong><br/>
                <div className="text-sm text-gray-600 mt-1">
                  <strong>Status:</strong> {isAssessmentActive ? 'Assessment Active' : 'Ready for Assessment'}<br/>
                  <strong>Coordinates:</strong><br/>
                  Lat: {selectedLocation.lat.toFixed(6)}<br/>
                  Lng: {selectedLocation.lng.toFixed(6)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}
        
        {/* FIXED: Casualty markers - Each at its own coordinate */}
        {casualties && casualties.length > 0 && casualties.map((casualty) => {
          // Debug log each marker being rendered
          console.log(`Rendering casualty marker: ID=${casualty.id}, position=[${casualty.lat}, ${casualty.lng}]`);
          
          return (
            <Marker
              key={`casualty-${casualty.id}`} // Unique key for each casualty
              position={[casualty.lat, casualty.lng]} // FIXED: Use casualty's exact coordinates
              icon={casualtyIcon}
            >
              <Popup>
                <div className="text-center min-w-[180px]">
                  <strong className="text-red-800">🚨 Casualty #{casualty.id}</strong><br/>
                  <div className="text-sm text-gray-600 mt-1">
                    <strong>Location:</strong><br/>
                    Lat: {casualty.lat.toFixed(6)}<br/>
                    Lng: {casualty.lng.toFixed(6)}<br/>
                    {casualty.confidence && (
                      <>
                        <strong>AI Confidence:</strong> {Math.round(casualty.confidence * 100)}%<br/>
                      </>
                    )}
                    {casualty.status && (
                      <>
                        <strong>Status:</strong> {casualty.status.replace('_', ' ').toUpperCase()}<br/>
                      </>
                    )}
                    {casualty.type && (
                      <>
                        <strong>Type:</strong> {casualty.type.toUpperCase()}<br/>
                      </>
                    )}
                    {casualty.severity && (
                      <>
                        <strong>Severity:</strong> {casualty.severity.toUpperCase()}<br/>
                      </>
                    )}
                  </div>
                  <div className="mt-2 text-xs text-red-600 font-medium">
                    ⚠️ IMMEDIATE ATTENTION REQUIRED
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
        
        {/* Debug info overlay */}
        {casualties && casualties.length > 0 && (
          <div className="absolute top-4 right-4 bg-white bg-opacity-90 p-2 rounded shadow z-[1000]">
            <div className="text-sm font-medium">
              📊 {casualties.length} Casualties Rendered
            </div>
          </div>
        )}
      </MapContainer>
    </div>
  );
}

export default MapComponent;
