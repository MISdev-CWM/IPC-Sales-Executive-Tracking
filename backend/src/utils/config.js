import 'dotenv/config';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || '',
  accessSecret: process.env.JWT_ACCESS_SECRET || '',
  refreshSecret: process.env.JWT_REFRESH_SECRET || '',
};

export function assertEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGODB_URI');
  if (env.accessSecret.length < 32) missing.push('JWT_ACCESS_SECRET (minimum 32 characters)');
  if (env.refreshSecret.length < 32) missing.push('JWT_REFRESH_SECRET (minimum 32 characters)');
  if (!Number.isInteger(env.port) || env.port < 1 || env.port > 65535) missing.push('PORT (1-65535)');

  if (missing.length) {
    throw new Error(`Invalid environment configuration: ${missing.join(', ')}`);
  }
}