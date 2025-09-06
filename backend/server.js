import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import incidentRoutes from './routes/incidents.js';
import assessmentRoutes from './routes/assessment.js'; // Add this line

const app = express();
const PORT = 5000;

// Your MongoDB Atlas connection string
const MONGODB_URI = 'mongodb+srv://aryangoelcs24a02035_db_user:fv6oW9874jmWkWmM@cluster0.9hj1jgu.mongodb.net/drone_disaster_db?retryWrites=true&w=majority&appName=Cluster0';

// Middleware - Allow all origins for CORS
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Add request logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path} - Origin: ${req.get('Origin') || 'No origin'}`);
  next();
});

// Routes
app.use('/api/incidents', incidentRoutes);
app.use('/api/assessment', assessmentRoutes); // Add this line

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Drone Disaster Assessment API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    database: mongoose.connection.readyState === 1 ? 'Connected to Atlas' : 'Disconnected',
    environment: 'production'
  });
});

// API health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Drone Disaster Assessment API Routes are running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    database: mongoose.connection.readyState === 1 ? 'Connected to Atlas' : 'Disconnected',
    routes: {
      incidents: '/api/incidents',
      assessment: '/api/assessment',
      startAssessment: '/api/assessment/start',
      getIncident: '/api/incidents/:id',
      getAllIncidents: '/api/incidents'
    }
  });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Drone Disaster Assessment API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      apiHealth: '/api/health',
      startAssessment: 'POST /api/assessment/start',
      rerunAssessment: 'POST /api/assessment/rerun/:id',
      getIncident: 'GET /api/incidents/:id',
      getAllIncidents: 'GET /api/incidents'
    },
    database: 'MongoDB Atlas',
    status: 'Running'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Drone Disaster Assessment API',
    version: '1.0.0',
    documentation: '/api',
    health: '/health',
    status: 'Online'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.stack}`);
  res.status(err.status || 500).json({ 
    error: 'Something went wrong!',
    message: err.message,
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: {
      root: '/',
      health: '/health',
      api: '/api',
      assessment: '/api/assessment',
      incidents: '/api/incidents'
    },
    timestamp: new Date().toISOString()
  });
});

// Enhanced MongoDB Atlas connection
console.log('🔄 Connecting to MongoDB Atlas...');

const mongooseOptions = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4,
  maxPoolSize: 10,
  heartbeatFrequencyMS: 10000,
  retryWrites: true,
  w: 'majority'
};

mongoose.connect(MONGODB_URI, mongooseOptions)
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas successfully');
    console.log(`📊 Database: ${mongoose.connection.db.databaseName}`);
    console.log(`🌐 Cluster: MongoDB Atlas Cloud`);
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log('🚀 Server Status: ONLINE');
      console.log(`📡 Server running on: http://localhost:${PORT}`);
      console.log(`🌐 Health check: http://localhost:${PORT}/health`);
      console.log(`📋 API info: http://localhost:${PORT}/api`);
      console.log(`🔍 API health: http://localhost:${PORT}/api/health`);
      console.log('🔥 CORS: Enabled for all origins');
      console.log('☁️ Database: MongoDB Atlas');
      console.log('📦 Ready to handle requests!');
      console.log('');
      console.log('🎯 Available Routes:');
      console.log('   POST /api/assessment/start - Start assessment');
      console.log('   GET /api/incidents - List incidents');
      console.log('   GET /api/incidents/:id - Get incident');
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB Atlas connection error:', error);
    process.exit(1);
  });

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connected to MongoDB Atlas');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️ Mongoose disconnected from MongoDB Atlas');
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Shutting down gracefully...');
  try {
    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

export default app;
