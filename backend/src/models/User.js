import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

export const USER_ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  SALES_EXECUTIVE: 'sales_executive',
});

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  employeeId: { type: String, required: true, trim: true, uppercase: true, maxlength: 30 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
  mobileNumber: { type: String, required: true, trim: true, maxlength: 16 },
  password: { type: String, required: true, minlength: 10, select: false },
  role: { type: String, required: true, enum: Object.values(USER_ROLES) },
  status: { type: Boolean, default: true, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, {
  timestamps: true,
  toJSON: {
    transform(_document, result) {
      delete result.password;
      delete result.__v;
      return result;
    },
  },
  toObject: {
    transform(_document, result) {
      delete result.password;
      delete result.__v;
      return result;
    },
  },
});

userSchema.index({ employeeId: 1 }, { unique: true });
userSchema.index({ mobileNumber: 1 }, { unique: true });
userSchema.index({ email: 1 }, {
  unique: true,
  partialFilterExpression: { email: { $type: 'string' } },
});
userSchema.index({ createdBy: 1, role: 1 });

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.verifyPassword = function verifyPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);