
import React, { useState, useEffect } from 'react';
import MapComponent from './components/MapComponent';
import CoordinateInput from './components/CoordinateInput';
import LoadingSpinner from './components/LoadingSpinner';
import { startAssessment } from './services/api';
import './index.css';

function App() {
  const [mapCenter, setMapCenter] = useState([0, 0]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [casualties, setCasualties] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentIncident, setCurrentIncident] = useState(null);
  const [error, setError] = useState(null);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleCoordinateSubmit = (lat, lng) => {
    // Don't allow coordinate changes during assessment
    if (!isLoading && !currentIncident) {
      const newCenter = [lat, lng];
      setMapCenter(newCenter);
      setSelectedLocation({ lat, lng });
      setError(null);
    }
  };

  const handleMapClick = (lat, lng) => {
    // Don't allow map clicks during assessment or if incident is active
    if (!isLoading && !currentIncident) {
      setSelectedLocation({ lat, lng });
      setError(null);
    }
  };

  const handleStartAssessment = async () => {
    if (!selectedLocation) {
      setError('Please select a location first');
      return;
    }

    setIsLoading(true);
    setCasualties([]);
    setError(null);

    try {
      const incidentName = `Incident_${new Date().toISOString().split('T')[0]}_${Date.now()}`;
      console.log('Starting assessment for:', incidentName, selectedLocation);
      
      const response = await startAssessment({
        incidentName,
        location: selectedLocation
      });

      console.log('Assessment response:', response);
      setCurrentIncident(response.incidentId);
      setCasualties(response.casualties || []);
      
      console.log(`✅ Received ${response.casualties?.length || 0} casualties from backend`);
      
    } catch (error) {
      console.error('Assessment failed:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Assessment failed. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAssessment = () => {
    setCasualties([]);
    setCurrentIncident(null);
    setSelectedLocation(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-900 text-white p-4 shadow-lg">
        <h1 className="text-3xl font-bold text-center">
          🌍 Automated Drone Disaster Assessment System
        </h1>
        <p className="text-center text-blue-200 mt-2">
          Select an area and start drone-based casualty assessment
        </p>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-500 text-white p-3 text-center">
          <span className="font-medium">⚠️ {error}</span>
        </div>
      )}

      {/* Main Content */}
      <div className="container mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* Control Panel */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-4">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Mission Control</h2>
            
            {/* Disable coordinate input during assessment */}
            <div className={isLoading || currentIncident ? 'opacity-50 pointer-events-none' : ''}>
              <CoordinateInput onSubmit={handleCoordinateSubmit} />
            </div>
            
            <div className="mt-6">
              <h3 className="font-medium mb-2 text-gray-700">Selected Location:</h3>
              {selectedLocation ? (
                <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded border">
                  <p><strong>Lat:</strong> {selectedLocation.lat.toFixed(6)}</p>
                  <p><strong>Lng:</strong> {selectedLocation.lng.toFixed(6)}</p>
                  <p><strong>Status:</strong> {
                    isLoading ? 'Assessment In Progress' : 
                    currentIncident ? 'Assessment Complete' : 
                    'Ready for Assessment'
                  }</p>
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">Click on map or enter coordinates</p>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={handleStartAssessment}
                disabled={!selectedLocation || isLoading || currentIncident}
                className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-medium
                           hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed
                           transition-colors duration-200 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Assessment In Progress...
                  </>
                ) : currentIncident ? (
                  '✅ Assessment Complete'
                ) : (
                  '🚁 Start Assessment'
                )}
              </button>

              {(casualties.length > 0 || currentIncident) && (
                <button
                  onClick={handleClearAssessment}
                  className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg font-medium
                             hover:bg-gray-700 transition-colors duration-200"
                >
                  🗑️ Clear Assessment
                </button>
              )}
            </div>

            {casualties.length > 0 && (
              <div className="mt-6">
                <h3 className="font-medium mb-2 text-gray-700">Assessment Results:</h3>
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                  <p className="text-red-800 font-medium text-lg">
                    🚨 {casualties.length} casualties detected
                  </p>
                  <p className="text-sm text-red-600 mt-2">
                    Hover over red markers on the map for details
                  </p>
                  {currentIncident && (
                    <p className="text-xs text-gray-500 mt-2">
                      Incident ID: {currentIncident}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* System Status */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h3 className="font-medium mb-2 text-gray-700">System Status:</h3>
              <div className="text-sm space-y-1">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span>Drone Network: Online</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span>Database: Connected</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span>AI Recognition: Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Map Area */}
          <div className="lg:col-span-3 relative">
            <MapComponent
              center={mapCenter}
              onMapClick={handleMapClick}
              selectedLocation={selectedLocation}
              casualties={casualties}
              isAssessmentActive={isLoading || !!currentIncident}
            />
            
            {isLoading && (
              <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[1000] rounded-lg">
                <LoadingSpinner />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white p-4 mt-8">
        <div className="container mx-auto text-center">
          <p className="text-sm">
            🤖 Automated Drone Disaster Assessment System v1.0 | 
            Emergency Response Technology | 
            Status: {isLoading ? 'Processing...' : 'Ready'}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
