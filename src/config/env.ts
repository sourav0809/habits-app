import { z } from 'zod';
import { Platform } from 'react-native';
// @ts-ignore - The @env module is virtualized by react-native-dotenv
import { API_URL_IOS, API_URL_ANDROID } from '@env';

/**
 * Define the schema for environment variables using Zod.
 * This ensures the app doesn't start with missing or invalid configuration.
 */
const envSchema = z.object({
  API_URL_IOS: z.string().url('API_URL_IOS must be a valid URL'),
  API_URL_ANDROID: z.string().url('API_URL_ANDROID must be a valid URL'),
});

// Validate the raw environment variables
const result = envSchema.safeParse({
  API_URL_IOS,
  API_URL_ANDROID,
});

if (!result.success) {
  console.error('❌ Invalid or missing environment variables:', result.error.format());
  throw new Error('Invalid environment variables. Please check your .env file.');
}

const validatedEnv = result.data;

/**
 * Export a cleaned, platform-aware configuration object.
 */
export const ENV = {
  API_URL: Platform.OS === 'android' ? validatedEnv.API_URL_ANDROID : validatedEnv.API_URL_IOS,
  IS_DEV: __DEV__,
} as const;

export type EnvConfig = typeof ENV;
