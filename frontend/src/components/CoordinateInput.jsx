import React, { useState } from 'react';

function CoordinateInput({ onSubmit }) {
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    
    if (isNaN(lat) || isNaN(lng)) {
      alert('Please enter valid numeric coordinates');
      return;
    }
    
    if (lat < -90 || lat > 90) {
      alert('Latitude must be between -90 and 90');
      return;
    }
    
    if (lng < -180 || lng > 180) {
      alert('Longitude must be between -180 and 180');
      return;
    }
    
    onSubmit(lat, lng);
  };

  const handleQuickLocation = (name, lat, lng) => {
    setLatitude(lat.toString());
    setLongitude(lng.toString());
    onSubmit(lat, lng);
  };

  const clearInputs = () => {
    setLatitude('');
    setLongitude('');
  };

  return (
    <div className="space-y-4">
      <h3 className="font-medium text-gray-700">Navigate to Coordinates</h3>
      
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Latitude (-90 to 90)
          </label>
          <input
            type="number"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="e.g., 28.7041"
            step="any"
            min="-90"
            max="90"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none 
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Longitude (-180 to 180)
          </label>
          <input
            type="number"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="e.g., 77.1025"
            step="any"
            min="-180"
            max="180"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none 
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex space-x-2">
          <button
            type="submit"
            disabled={!latitude || !longitude}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md 
                       hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed
                       transition-colors duration-200"
          >
            📍 Go to Location
          </button>
          <button
            type="button"
            onClick={clearInputs}
            className="px-3 py-2 bg-gray-300 text-gray-700 rounded-md 
                       hover:bg-gray-400 transition-colors duration-200"
          >
            ✕
          </button>
        </div>
      </form>

      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Locations:</h4>
        <div className="grid grid-cols-1 gap-2">
          {[
            { name: 'New Delhi, India', lat: 28.7041, lng: 77.1025, flag: '🇮🇳' },
            { name: 'New York, USA', lat: 40.7128, lng: -74.0060, flag: '🇺🇸' },
            { name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, flag: '🇯🇵' },
            { name: 'London, UK', lat: 51.5074, lng: -0.1278, flag: '🇬🇧' },
            { name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093, flag: '🇦🇺' },
          ].map((location) => (
            <button
              key={location.name}
              onClick={() => handleQuickLocation(location.name, location.lat, location.lng)}
              className="w-full text-left text-sm bg-gray-50 hover:bg-gray-100 
                         p-2 rounded border transition-colors duration-200"
            >
              <span className="mr-2">{location.flag}</span>
              {location.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CoordinateInput;
