import express from 'express';
import Incident from '../models/Incident.js';

const router = express.Router();

// GET /api/incidents - List all incidents with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      priority, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;
    
    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Incident.countDocuments(filter)
    ]);
    
    const response = {
      incidents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      filters: { status, priority },
      sort: { sortBy, sortOrder }
    };
    
    console.log(`📋 Retrieved ${incidents.length} incidents (page ${page})`);
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error fetching incidents:', error);
    res.status(500).json({ 
      error: 'Failed to fetch incidents',
      message: error.message 
    });
  }
});

// GET /api/incidents/:id - Get specific incident details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid incident ID format' });
    }
    
    const incident = await Incident.findById(id);
    
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    console.log(`📄 Retrieved incident: ${incident.incidentName}`);
    res.json({
      incident: {
        id: incident._id,
        name: incident.incidentName,
        location: incident.location,
        status: incident.status,
        priority: incident.priority,
        totalCasualties: incident.casualties,
        description: incident.description,
        createdAt: incident.createdAt,
        updatedAt: incident.updatedAt
      }
    });
    
  } catch (error) {
    console.error('❌ Error fetching incident:', error);
    res.status(500).json({ 
      error: 'Failed to fetch incident',
      message: error.message 
    });
  }
});

// PUT /api/incidents/:id/status - Update incident status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['active', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be: active, completed, or cancelled' 
      });
    }
    
    const incident = await Incident.findByIdAndUpdate(
      id,
      { status, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    console.log(`✅ Updated incident ${id} status to: ${status}`);
    res.json(incident);
    
  } catch (error) {
    console.error('❌ Error updating incident:', error);
    res.status(500).json({ 
      error: 'Failed to update incident',
      message: error.message 
    });
  }
});

// PUT /api/incidents/:id - Update incident details
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { incidentName, description, priority } = req.body;
    
    const updateData = {};
    if (incidentName) updateData.incidentName = incidentName;
    if (description) updateData.description = description;
    if (priority) updateData.priority = priority;
    updateData.updatedAt = Date.now();
    
    const incident = await Incident.findByIdAndUpdate(id, updateData, { new: true });
    
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    console.log(`✅ Updated incident: ${incident.incidentName}`);
    res.json(incident);
    
  } catch (error) {
    console.error('❌ Error updating incident:', error);
    res.status(500).json({ 
      error: 'Failed to update incident',
      message: error.message 
    });
  }
});

// DELETE /api/incidents/:id - Delete incident
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const incident = await Incident.findByIdAndDelete(id);
    
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    
    console.log(`🗑️ Deleted incident: ${incident.incidentName}`);
    res.json({ message: 'Incident deleted successfully', incident });
    
  } catch (error) {
    console.error('❌ Error deleting incident:', error);
    res.status(500).json({ 
      error: 'Failed to delete incident',
      message: error.message 
    });
  }
});

export default router;
