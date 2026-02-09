import { z } from 'zod';
import { config } from 'dotenv';

config({ path: '.env' });
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z
    .string("PORT is required")
    .transform(val => Number(val))
    .refine(val => !isNaN(val), { message: 'PORT must be a number' })
    .default(5000),
  MONGO_URI: z.string("MONGO_URI is required").min(1),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;
