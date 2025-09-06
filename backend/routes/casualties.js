import express from 'express';
import Casualty from '../models/Casualty.js';

const router = express.Router();

// GET /api/casualties/incident/:incidentId - Get casualties for specific incident
router.get('/incident/:incidentId', async (req, res) => {
  try {
    const { incidentId } = req.params;
    const { status, type, severity } = req.query;
    
    // Build filter
    const filter = { incidentId };
    if (status) filter.status = status;
    if (type) filter.casualtyType = type;
    if (severity) filter.severity = severity;
    
    const casualties = await Casualty.find(filter).sort({ detectedAt: 1 });
    
    const response = {
      incidentId,
      casualties: casualties.map(casualty => ({
        id: casualty.casualtyId,
        lat: casualty.lat,
        lng: casualty.lng,
        confidence: casualty.confidence,
        status: casualty.status,
        type: casualty.casualtyType,
        severity: casualty.severity,
        detectedAt: casualty.detectedAt,
        notes: casualty.notes
      })),
      statistics: {
        total: casualties.length,
        active: casualties.filter(c => c.status === 'detected').length,
        rescued: casualties.filter(c => c.status === 'rescued').length,
        falsePositive: casualties.filter(c => c.status === 'false_positive').length,
        byType: {
          person: casualties.filter(c => c.casualtyType === 'person').length,
          vehicle: casualties.filter(c => c.casualtyType === 'vehicle').length,
          unknown: casualties.filter(c => c.casualtyType === 'unknown').length
        },
        bySeverity: {
          minor: casualties.filter(c => c.severity === 'minor').length,
          moderate: casualties.filter(c => c.severity === 'moderate').length,
          severe: casualties.filter(c => c.severity === 'severe').length,
          critical: casualties.filter(c => c.severity === 'critical').length
        }
      }
    };
    
    console.log(`📊 Retrieved ${casualties.length} casualties for incident ${incidentId}`);
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error fetching casualties:', error);
    res.status(500).json({ 
      error: 'Failed to fetch casualties',
      message: error.message 
    });
  }
});

// PUT /api/casualties/:incidentId/:casualtyId/status - Update casualty status
router.put('/:incidentId/:casualtyId/status', async (req, res) => {
  try {
    const { incidentId, casualtyId } = req.params;
    const { status, notes } = req.body;
    
    if (!['detected', 'rescued', 'deceased', 'false_positive', 'verified'].includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be: detected, rescued, deceased, false_positive, or verified' 
      });
    }
    
    const updateData = { status, lastUpdated: Date.now() };
    if (notes) updateData.notes = notes;
    
    const casualty = await Casualty.findOneAndUpdate(
      { incidentId, casualtyId: parseInt(casualtyId) },
      updateData,
      { new: true }
    );
    
    if (!casualty) {
      return res.status(404).json({ error: 'Casualty not found' });
    }
    
    console.log(`✅ Updated casualty ${casualtyId} status to: ${status}`);
    res.json({
      id: casualty.casualtyId,
      status: casualty.status,
      notes: casualty.notes,
      lastUpdated: casualty.lastUpdated
    });
    
  } catch (error) {
    console.error('❌ Error updating casualty:', error);
    res.status(500).json({ 
      error: 'Failed to update casualty',
      message: error.message 
    });
  }
});

// DELETE /api/casualties/:incidentId/:casualtyId - Remove casualty
router.delete('/:incidentId/:casualtyId', async (req, res) => {
  try {
    const { incidentId, casualtyId } = req.params;
    
    const casualty = await Casualty.findOneAndDelete({
      incidentId,
      casualtyId: parseInt(casualtyId)
    });
    
    if (!casualty) {
      return res.status(404).json({ error: 'Casualty not found' });
    }
    
    console.log(`🗑️ Deleted casualty ${casualtyId} from incident ${incidentId}`);
    res.json({ message: 'Casualty removed successfully' });
    
  } catch (error) {
    console.error('❌ Error deleting casualty:', error);
    res.status(500).json({ 
      error: 'Failed to delete casualty',
      message: error.message 
    });
  }
});

export default router;
