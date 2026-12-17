import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  address: { type: String, required: true, trim: true, minlength: 2, maxlength: 300 },
  assignedExecutives: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }],
}, {
  timestamps: true,
});

export default mongoose.model('Shop', shopSchema);
