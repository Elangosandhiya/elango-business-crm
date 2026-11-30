const fs = require('node:fs/promises');
const path = require('node:path');
const pool = require('../config/db');

async function initializeDatabase() {
  try {
    const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');
    const schema = await fs.readFile(schemaPath, 'utf8');
    await pool.query(schema);
    console.log('Database schema initialized.');
  } catch (error) {
    console.error('Database schema initialization failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initializeDatabase().catch((error) => {
  console.error('Database connection pool shutdown failed:', error.message);
  process.exitCode = 1;
});
