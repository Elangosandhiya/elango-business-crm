/**
 * PostgreSQL connection pool configuration.
 * Activated in Phase 2 when database is provisioned.
 */
const { Pool } = require('pg');
require('dotenv').config();

const sslModeRequiresTls = /(?:\?|&)sslmode=require(?:&|$)/i.test(
  process.env.DATABASE_URL || '',
);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : sslModeRequiresTls,
});

pool.on('connect', () => {
  console.log('✓  Connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('✗  PostgreSQL connection error:', err.message);
  process.exit(1);
});

module.exports = pool;
