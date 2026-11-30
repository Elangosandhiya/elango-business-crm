const express = require('express');
const pool = require('../config/db');
const authMiddleware = require('../middleware/auth.middleware');
const router = express.Router();

router.use(authMiddleware);

router.use((_req, _res, next) => {
  if (!process.env.DATABASE_URL) {
    const error = new Error(
      'Database is not configured. Set DATABASE_URL in server/.env and run npm --prefix server run db:init.'
    );
    error.status = 503;
    return next(error);
  }
  next();
});

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, description, created_at FROM categories ORDER BY name ASC'
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';

  if (!name || name.length > 100) {
    const error = new Error(
      name ? 'Category name must be 100 characters or fewer.' : 'Category name is required.'
    );
    error.status = 400;
    return next(error);
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    const error = new Error('Category description must be text.');
    error.status = 400;
    return next(error);
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO categories (name, description)
       VALUES ($1, $2)
       RETURNING id, name, description, created_at`,
      [name, description]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      const conflict = new Error('A category with this name already exists.');
      conflict.status = 409;
      return next(conflict);
    }
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  const { id } = req.params;
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : null;

  if (!/^[1-9]\d*$/.test(id)) {
    const error = new Error('Category ID must be a positive integer.');
    error.status = 400;
    return next(error);
  }

  if (!name || name.length > 100) {
    const error = new Error(
      name ? 'Category name must be 100 characters or fewer.' : 'Category name is required.'
    );
    error.status = 400;
    return next(error);
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    const error = new Error('Category description must be text.');
    error.status = 400;
    return next(error);
  }

  try {
    const { rows } = await pool.query(
      `UPDATE categories
       SET name = $1, description = COALESCE($2, description)
       WHERE id = $3
       RETURNING id, name, description, created_at`,
      [name, description, id]
    );

    if (!rows.length) {
      const error = new Error('Category not found.');
      error.status = 404;
      return next(error);
    }

    res.json(rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      const conflict = new Error('A category with this name already exists.');
      conflict.status = 409;
      return next(conflict);
    }
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  const { id } = req.params;
  if (!/^[1-9]\d*$/.test(id)) {
    const error = new Error('Category ID must be a positive integer.');
    error.status = 400;
    return next(error);
  }

  try {
    const { rowCount } = await pool.query(
      'DELETE FROM categories WHERE id = $1',
      [id]
    );

    if (!rowCount) {
      const error = new Error('Category not found.');
      error.status = 404;
      return next(error);
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
