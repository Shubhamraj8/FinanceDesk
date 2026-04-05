require('dotenv').config();

const { z } = require('zod');

const registerModeSchema = z.enum(['off', 'admin', 'public']);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  CORS_ORIGIN: z.string().default('*'),
  LOG_LEVEL: z.string().default('info'),
  AUTH_REGISTER_MODE: registerModeSchema.default('off'),
});

/** @type {z.infer<typeof envSchema> | undefined} */
let cached;

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    throw new Error(`Invalid environment: ${msg}`);
  }
  cached = parsed.data;
  return cached;
}

function getEnv() {
  if (!cached) {
    loadEnv();
  }
  return /** @type {z.infer<typeof envSchema>} */ (cached);
}

module.exports = {
  env: new Proxy(
    {},
    {
      get(_, prop) {
        return getEnv()[prop];
      },
    },
  ),
  loadEnv,
  /** For tests: reset cached env after process.env changes */
  __resetEnvCache() {
    cached = undefined;
  },
};
