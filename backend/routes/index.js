import express from 'express';
import incidentRoutes from './incidents.js';
import assessmentRoutes from './assessment.js';
import casualtyRoutes from './casualties.js';

const router = express.Router();

// Health check for API
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Drone Disaster Assessment API Routes',
    timestamp: new Date().toISOString(),
    routes: {
      incidents: '/api/incidents',
      assessment: '/api/assessment',
      casualties: '/api/casualties'
    }
  });
});

// Mount route modules
router.use('/incidents', incidentRoutes);
router.use('/assessment', assessmentRoutes);
router.use('/casualties', casualtyRoutes);

export default router;
