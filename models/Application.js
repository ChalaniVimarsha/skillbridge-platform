import mongoose from 'mongoose';

const ApplicationSchema = new mongoose.Schema({
  jobId: { type: String, required: true },
  applicantName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  cvText: { type: String },
  aiMatchScore: { type: Number, default: 0 },
  status: { type: String, default: 'Submitted' },
  appliedAt: { type: Date, default: Date.now }
});

export default mongoose.models.Application || mongoose.model('Application', ApplicationSchema);
