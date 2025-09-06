// Advanced casualty generation with realistic patterns - FIXED DISTANCES
export function generateMockCasualties(baseLat, baseLng, count = null) {
    const casualtyCount = count || Math.floor(Math.random() * 8) + 3; // 3-10 casualties
    const casualties = [];
    
    console.log(`🎯 Generating ${casualtyCount} casualties near coordinates: ${baseLat}, ${baseLng}`);
    
    // Define different disaster patterns
    const disasterPatterns = [
      'clustered', // casualties close together (building collapse)
      'scattered', // casualties spread out (earthquake)
      'linear'     // casualties in a line (traffic accident)
    ];
    
    const pattern = disasterPatterns[Math.floor(Math.random() * disasterPatterns.length)];
    
    // FIXED: Much smaller offsets to keep casualties within 100-200m
    for (let i = 1; i <= casualtyCount; i++) {
      let latOffset, lngOffset;
      
      switch (pattern) {
        case 'clustered':
          // Very small radius, high density (30-50m radius)
          latOffset = (Math.random() - 0.5) * 0.0008; // ~44m radius
          lngOffset = (Math.random() - 0.5) * 0.0008;
          break;
        case 'linear':
          // Linear distribution along a road/path (100m line)
          latOffset = (Math.random() - 0.5) * 0.0004; // ~22m width
          lngOffset = (i / casualtyCount - 0.5) * 0.0018; // ~100m length
          break;
        default: // scattered
          // Wider distribution but still within 200m
          latOffset = (Math.random() - 0.5) * 0.0036; // ~200m radius
          lngOffset = (Math.random() - 0.5) * 0.0036;
      }
      
      const casualtyLat = baseLat + latOffset;
      const casualtyLng = baseLng + lngOffset;
      
      const casualty = {
        casualtyId: i,
        lat: casualtyLat,
        lng: casualtyLng,
        confidence: Math.random() * 0.4 + 0.6, // 0.6-1.0 confidence
        status: Math.random() > 0.15 ? 'detected' : 'false_positive', // 85% real
        casualtyType: Math.random() > 0.8 ? 'vehicle' : 'person',
        severity: ['minor', 'moderate', 'severe', 'critical'][Math.floor(Math.random() * 4)]
      };
      
      casualties.push(casualty);
      console.log(`   Casualty ${i}: ${casualtyLat.toFixed(6)}, ${casualtyLng.toFixed(6)}`);
    }
    
    console.log(`🎯 Generated ${casualtyCount} casualties using ${pattern} pattern within ~200m radius`);
    return casualties;
  }
  
  // Generate casualties based on disaster type with FIXED distances
  export function generateCasualtiesByDisasterType(baseLat, baseLng, disasterType) {
    let pattern, count, severityBias;
    
    switch (disasterType.toLowerCase()) {
      case 'earthquake':
        pattern = 'scattered';
        count = Math.floor(Math.random() * 15) + 5; // 5-20 casualties
        severityBias = ['severe', 'critical']; // More severe injuries
        break;
      case 'flood':
        pattern = 'linear';
        count = Math.floor(Math.random() * 10) + 3; // 3-13 casualties
        severityBias = ['minor', 'moderate']; // Generally less severe
        break;
      case 'building_collapse':
        pattern = 'clustered';
        count = Math.floor(Math.random() * 25) + 10; // 10-35 casualties
        severityBias = ['moderate', 'severe', 'critical'];
        break;
      case 'traffic_accident':
        pattern = 'linear';
        count = Math.floor(Math.random() * 6) + 2; // 2-8 casualties
        severityBias = ['minor', 'moderate', 'severe'];
        break;
      default:
        return generateMockCasualties(baseLat, baseLng);
    }
    
    const casualties = [];
    
    for (let i = 1; i <= count; i++) {
      let latOffset, lngOffset;
      
      switch (pattern) {
        case 'clustered':
          // Building collapse - very tight cluster (20-30m)
          latOffset = (Math.random() - 0.5) * 0.0005; // ~27m
          lngOffset = (Math.random() - 0.5) * 0.0005;
          break;
        case 'linear':
          // Traffic/flood - line pattern (150m length, 20m width)
          latOffset = (Math.random() - 0.5) * 0.0004; // ~22m width
          lngOffset = (i / count - 0.5) * 0.0027; // ~150m length
          break;
        default: // scattered
          // Earthquake - wider spread but contained (300m radius max)
          latOffset = (Math.random() - 0.5) * 0.0054; // ~300m radius
          lngOffset = (Math.random() - 0.5) * 0.0054;
      }
      
      const casualty = {
        casualtyId: i,
        lat: baseLat + latOffset,
        lng: baseLng + lngOffset,
        confidence: Math.random() * 0.3 + 0.7, // Higher confidence for specific disasters
        status: Math.random() > 0.1 ? 'detected' : 'false_positive', // 90% real
        casualtyType: disasterType === 'traffic_accident' && Math.random() > 0.5 ? 'vehicle' : 'person',
        severity: severityBias[Math.floor(Math.random() * severityBias.length)]
      };
      
      casualties.push(casualty);
    }
    
    console.log(`🎯 Generated ${count} casualties for ${disasterType} using ${pattern} pattern`);
    return casualties;
  }
  
  // Generate casualties in specific geographic patterns with FIXED distances
  export function generateCasualtiesInPattern(baseLat, baseLng, pattern, options = {}) {
    const {
      count = Math.floor(Math.random() * 8) + 3,
      radius = 0.0036, // FIXED: ~200m instead of 0.02 (~1.1km)
      confidence = [0.6, 1.0],
      realCasualtyRate = 0.85
    } = options;
    
    const casualties = [];
    
    for (let i = 1; i <= count; i++) {
      let lat, lng;
      
      switch (pattern) {
        case 'circle':
          const angle = (i / count) * 2 * Math.PI;
          const distance = radius * Math.sqrt(Math.random());
          lat = baseLat + distance * Math.cos(angle);
          lng = baseLng + distance * Math.sin(angle);
          break;
          
        case 'grid':
          const gridSize = Math.ceil(Math.sqrt(count));
          const row = Math.floor((i - 1) / gridSize);
          const col = (i - 1) % gridSize;
          lat = baseLat + (row - gridSize/2) * (radius / gridSize);
          lng = baseLng + (col - gridSize/2) * (radius / gridSize);
          break;
          
        case 'line':
          lat = baseLat + (Math.random() - 0.5) * 0.0004; // ~22m width
          lng = baseLng + ((i / count) - 0.5) * radius;
          break;
          
        default: // random
          lat = baseLat + (Math.random() - 0.5) * radius;
          lng = baseLng + (Math.random() - 0.5) * radius;
      }
      
      const casualty = {
        casualtyId: i,
        lat: lat,
        lng: lng,
        confidence: Math.random() * (confidence[1] - confidence[0]) + confidence[0],
        status: Math.random() < realCasualtyRate ? 'detected' : 'false_positive',
        casualtyType: Math.random() > 0.8 ? 'vehicle' : 'person',
        severity: ['minor', 'moderate', 'severe', 'critical'][Math.floor(Math.random() * 4)]
      };
      
      casualties.push(casualty);
    }
    
    console.log(`🎯 Generated ${count} casualties in ${pattern} pattern within ~200m`);
    return casualties;
  }
  