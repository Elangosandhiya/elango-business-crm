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
      `SELECT b.id, b.name, b.description, b.category_id,
              c.name AS category_name, b.phone, b.email, b.website,
              b.address, b.is_featured, b.created_at
       FROM businesses b
       LEFT JOIN categories c ON c.id = b.category_id
       ORDER BY b.created_at DESC, b.id DESC`
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  const body = req.body || {};
  const fields = {
    name: 150,
    description: 2000,
    phone: 50,
    email: 254,
    website: 2048,
    address: 500,
  };
  const values = {};

  for (const [field, maxLength] of Object.entries(fields)) {
    const value = body[field] === undefined ? '' : body[field];
    if (typeof value !== 'string') {
      const error = new Error(`Business ${field} must be text.`);
      error.status = 400;
      return next(error);
    }

    values[field] = value.trim();
    if (values[field].length > maxLength) {
      const error = new Error(`Business ${field} must be ${maxLength} characters or fewer.`);
      error.status = 400;
      return next(error);
    }
  }

  if (!values.name) {
    const error = new Error('Business name is required.');
    error.status = 400;
    return next(error);
  }

  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    const error = new Error('Enter a valid email address.');
    error.status = 400;
    return next(error);
  }

  if (values.website) {
    try {
      const website = new URL(values.website);
      if (!['http:', 'https:'].includes(website.protocol)) {
        throw new Error('unsupported protocol');
      }
    } catch {
      const error = new Error('Enter a valid website URL beginning with http:// or https://.');
      error.status = 400;
      return next(error);
    }
  }

  const categoryId =
    body.category_id === undefined || body.category_id === ''
      ? null
      : body.category_id;
  if (categoryId !== null && !/^[1-9]\d*$/.test(String(categoryId))) {
    const error = new Error('Choose a valid business category.');
    error.status = 400;
    return next(error);
  }

  const isFeatured =
    body.is_featured === undefined ? false : body.is_featured;
  if (typeof isFeatured !== 'boolean') {
    const error = new Error('Business featured status must be true or false.');
    error.status = 400;
    return next(error);
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO businesses
         (name, description, category_id, phone, email, website, address, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, description, category_id, phone, email,
                 website, address, is_featured, created_at`,
      [
        values.name,
        values.description,
        categoryId,
        values.phone,
        values.email,
        values.website,
        values.address,
        isFeatured,
      ]
    );

    const business = rows[0];
    if (business.category_id) {
      const category = await pool.query(
        'SELECT name FROM categories WHERE id = $1',
        [business.category_id]
      );
      business.category_name = category.rows[0]?.name || null;
    } else {
      business.category_name = null;
    }

    res.status(201).json(business);
  } catch (error) {
    if (error.code === '23503') {
      const invalidCategory = new Error('The selected category does not exist.');
      invalidCategory.status = 400;
      return next(invalidCategory);
    }
    next(error);
  }
});

module.exports = router;
