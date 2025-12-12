import path from 'path';

import { config } from 'dotenv';

export function loadEnv(envPath?: string) {
  const result = config({ path: envPath || path.resolve(process.cwd(), '.env') });
  if (result.error) {
    console.warn('No .env file found or error loading it:', result.error.message);
  }
  return result;
}

export function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export function getEnv(key: string, defaultValue?: string): string | undefined {
  return process.env[key] || defaultValue;
}
