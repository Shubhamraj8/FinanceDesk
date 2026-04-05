const path = require('path');
const { execSync } = require('child_process');

require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env.test'), override: true });
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

if (!process.env.TEST_DATABASE_URL) {
  process.env.TEST_DATABASE_URL = process.env.DATABASE_URL;
}

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.NODE_ENV = 'test';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  process.env.JWT_SECRET = 'test-jwt-secret-min-16-chars';
}

const { __resetEnvCache } = require('../config/env');
__resetEnvCache();

const root = path.join(__dirname, '..', '..');
execSync('npx prisma migrate deploy', {
  cwd: root,
  stdio: 'inherit',
  env: process.env,
});
