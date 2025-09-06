import mongoose from 'mongoose';

const casualtySchema = new mongoose.Schema({
  incidentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Incident',
    required: true
  },
  casualtyId: {
    type: Number,
    required: true
  },
  lat: {
    type: Number,
    required: true,
    min: -90,
    max: 90
  },
  lng: {
    type: Number,
    required: true,
    min: -180,
    max: 180
  },
  status: {
    type: String,
    enum: ['detected', 'rescued', 'deceased', 'false_positive', 'verified'],
    default: 'detected'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.8
  },
  casualtyType: {
    type: String,
    enum: ['person', 'vehicle', 'structure', 'unknown'],
    default: 'person'
  },
  severity: {
    type: String,
    enum: ['minor', 'moderate', 'severe', 'critical', 'unknown'],
    default: 'unknown'
  },
  notes: {
    type: String,
    default: '',
    maxlength: 500
  },
  detectedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

// Compound indices for efficient querying
casualtySchema.index({ incidentId: 1, casualtyId: 1 });
casualtySchema.index({ incidentId: 1, status: 1 });
casualtySchema.index({ detectedAt: -1 });
casualtySchema.index({ 'lat': 1, 'lng': 1 });

// Update lastUpdated before saving
casualtySchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  next();
});

// Virtual for formatted coordinates
casualtySchema.virtual('formattedLocation').get(function() {
  return `${this.lat.toFixed(6)}, ${this.lng.toFixed(6)}`;
});

// Virtual for confidence percentage
casualtySchema.virtual('confidencePercentage').get(function() {
  return Math.round(this.confidence * 100);
});

// Ensure virtual fields are serialized
casualtySchema.set('toJSON', { virtuals: true });

const Casualty = mongoose.model('Casualty', casualtySchema);

export default Casualty;
    