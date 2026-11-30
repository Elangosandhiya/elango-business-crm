const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// --------------- Middleware ---------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --------------- Health Check ---------------
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Elango Business CRM API',
    timestamp: new Date().toISOString(),
  });
});

// --------------- Routes ---------------
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/businesses', require('./routes/business.routes'));

// Remaining routes are planned for Phase 2:
// app.use('/api/auth',       require('./routes/auth.routes'));
// app.use('/api/dashboard',   require('./routes/dashboard.routes'));

// --------------- 404 Handler ---------------
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// --------------- Global Error Handler ---------------
app.use((err, _req, res, _next) => {
  console.error('Server Error:', err.message);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});

// --------------- Start Server ---------------
app.listen(PORT, () => {
  console.log(`✓  Elango CRM API running → http://localhost:${PORT}`);
  console.log(`   Health check           → http://localhost:${PORT}/api/health`);
});
