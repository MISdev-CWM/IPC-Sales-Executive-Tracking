import mongoose from 'mongoose';
import { env } from '../utils/config.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri);
  console.info('Connected to MongoDB');
}