import mongoose from 'mongoose';

const bootstrapLockSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

export default mongoose.model('BootstrapLock', bootstrapLockSchema);