import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema({
  incidentName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  location: {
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
    }
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  casualties: {
    type: Number,
    default: 0,
    min: 0
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  description: {
    type: String,
    default: '',
    maxlength: 1000
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create index for location queries
incidentSchema.index({ 'location.lat': 1, 'location.lng': 1 });
incidentSchema.index({ createdAt: -1 });
incidentSchema.index({ status: 1 });

// Update the updatedAt field before saving
incidentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for formatted coordinates
incidentSchema.virtual('formattedLocation').get(function() {
  return `${this.location.lat.toFixed(6)}, ${this.location.lng.toFixed(6)}`;
});

// Ensure virtual fields are serialized
incidentSchema.set('toJSON', { virtuals: true });

const Incident = mongoose.model('Incident', incidentSchema);

export default Incident;
