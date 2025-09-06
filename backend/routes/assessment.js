import express from 'express';
import Incident from '../models/Incident.js';
import Casualty from '../models/Casualty.js';
import { generateMockCasualties } from '../utils/casualtyGenerator.js';

const router = express.Router();

// POST /api/assessment/start - Start new drone assessment
router.post('/start', async (req, res) => {
  try {
    console.log('📥 Received assessment request:', req.body);
    
    const { incidentName, location } = req.body;
    
    // Enhanced validation
    if (!incidentName || typeof incidentName !== 'string') {
      return res.status(400).json({ 
        error: 'Invalid incident name. Must be a non-empty string.' 
      });
    }
    
    if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
      return res.status(400).json({ 
        error: 'Invalid location. Must include numeric lat and lng coordinates.' 
      });
    }
    
    if (location.lat < -90 || location.lat > 90) {
      return res.status(400).json({ 
        error: 'Invalid latitude. Must be between -90 and 90.' 
      });
    }
    
    if (location.lng < -180 || location.lng > 180) {
      return res.status(400).json({ 
        error: 'Invalid longitude. Must be between -180 and 180.' 
      });
    }

    console.log(`📍 Using EXACT coordinates: ${location.lat}, ${location.lng}`);

    // Check for duplicate incident names
    const existingIncident = await Incident.findOne({ incidentName });
    if (existingIncident) {
      console.log('⚠️ Duplicate incident name, appending timestamp');
    }

    // Create new incident with EXACT coordinates (minimal rounding)
    const incident = new Incident({
      incidentName: existingIncident ? `${incidentName}_${Date.now()}` : incidentName,
      location: {
        lat: Number(location.lat.toFixed(8)), // More precision
        lng: Number(location.lng.toFixed(8))  // More precision
      },
      priority: 'high',
      description: `Automated drone assessment initiated at coordinates ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`
    });

    await incident.save();
    console.log('✅ Created incident:', incident._id);
    console.log('📍 Incident coordinates:', incident.location);

    // Generate casualties using the EXACT incident coordinates
    const mockCasualties = generateMockCasualties(incident.location.lat, incident.location.lng);
    
    // Enhanced casualty data mapping with proper structure
    const casualtiesData = mockCasualties.map(casualty => ({
      incidentId: incident._id,
      casualtyId: casualty.casualtyId,
      lat: casualty.lat,
      lng: casualty.lng,
      confidence: casualty.confidence,
      status: casualty.status,
      casualtyType: casualty.casualtyType,
      severity: casualty.severity,
      notes: `Auto-detected via drone assessment - Pattern analysis: ${Math.random() > 0.5 ? 'confirmed' : 'pending verification'}`
    }));
    
    console.log(`📋 About to save ${casualtiesData.length} casualties:`);
    casualtiesData.forEach((casualty, index) => {
      console.log(`   ${index + 1}. Casualty ${casualty.casualtyId}: ${casualty.lat.toFixed(6)}, ${casualty.lng.toFixed(6)}`);
    });
    
    // Save casualties with error handling
    let savedCasualties;
    try {
      savedCasualties = await Casualty.insertMany(casualtiesData);
      console.log(`💾 Successfully saved ${savedCasualties.length} casualties to database`);
    } catch (casualtyError) {
      console.error('❌ Error saving casualties:', casualtyError);
      savedCasualties = [];
    }
    
    // Update incident statistics
    const activeCasualties = savedCasualties.filter(c => c.status !== 'false_positive');
    incident.casualties = activeCasualties.length;
    
    // Set priority based on casualty count
    if (activeCasualties.length > 7) {
      incident.priority = 'critical';
    } else if (activeCasualties.length > 4) {
      incident.priority = 'high';
    } else {
      incident.priority = 'medium';
    }
    
    await incident.save();
    console.log(`📊 Updated incident: ${incident.casualties} active casualties, priority: ${incident.priority}`);

    // Simulate processing delay
    const processingTime = Math.random() * 3000 + 2000;
    await new Promise(resolve => setTimeout(resolve, processingTime));

    // Format response with ALL casualties
    const responseData = {
      incidentId: incident._id,
      incidentName: incident.incidentName,
      priority: incident.priority,
      totalCasualties: savedCasualties.length,
      activeCasualties: activeCasualties.length,
      casualties: savedCasualties.map(casualty => ({
        id: casualty.casualtyId,
        lat: casualty.lat,
        lng: casualty.lng,
        confidence: casualty.confidence,
        status: casualty.status,
        type: casualty.casualtyType,
        severity: casualty.severity
      })),
      timestamp: incident.createdAt,
      location: incident.location
    };

    console.log(`🎉 Assessment completed for ${incident.incidentName}:`);
    console.log(`   📍 Incident Location: ${incident.location.lat}, ${incident.location.lng}`);
    console.log(`   🚨 Total casualties: ${savedCasualties.length}`);
    console.log(`   ✅ Active casualties: ${activeCasualties.length}`);
    console.log(`   📤 Sending ${responseData.casualties.length} casualties to frontend`);
    
    res.json(responseData);
    
  } catch (error) {
    console.error('❌ Error starting assessment:', error);
    res.status(500).json({ 
      error: 'Failed to start assessment',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// POST /api/assessment/rerun/:id - Rerun assessment for existing incident
router.post('/rerun/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    // Clear existing casualties
    await Casualty.deleteMany({ incidentId: incident._id });
    console.log(`🗑️ Cleared existing casualties for incident ${id}`);
    
    // Generate new casualties using the EXACT incident coordinates
    const mockCasualties = generateMockCasualties(incident.location.lat, incident.location.lng);
    const casualtiesData = mockCasualties.map(casualty => ({
      incidentId: incident._id,
      casualtyId: casualty.casualtyId,
      lat: casualty.lat,
      lng: casualty.lng,
      confidence: casualty.confidence,
      status: casualty.status,
      casualtyType: casualty.casualtyType,
      severity: casualty.severity,
      notes: `Re-assessment via drone - Updated scan: ${new Date().toISOString()}`
    }));
    
    const savedCasualties = await Casualty.insertMany(casualtiesData);
    
    // Update incident
    const activeCasualties = savedCasualties.filter(c => c.status !== 'false_positive');
    incident.casualties = activeCasualties.length;
    incident.updatedAt = Date.now();
    await incident.save();
    
    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const responseData = {
      incidentId: incident._id,
      message: 'Assessment rerun completed',
      casualties: savedCasualties.map(casualty => ({
        id: casualty.casualtyId,
        lat: casualty.lat,
        lng: casualty.lng,
        confidence: casualty.confidence,
        status: casualty.status,
        type: casualty.casualtyType,
        severity: casualty.severity
      }))
    };
    
    console.log(`🔄 Rerun assessment for ${incident.incidentName}: ${savedCasualties.length} casualties`);
    res.json(responseData);
    
  } catch (error) {
    console.error('❌ Error rerunning assessment:', error);
    res.status(500).json({ 
      error: 'Failed to rerun assessment',
      message: error.message 
    });
  }
});

export default router;
