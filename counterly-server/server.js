const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();
const { createToken, publicUser, requireUser } = require('./auth');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// 1. Get branches for the Sign Up dropdown
app.get('/api/branches', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name FROM branches ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Create account (Sign Up)
app.post('/api/signup', async (req, res) => {
  const { fullName, branchId, email, password } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (full_name, branch_id, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, branch_id, role`,
      [fullName, branchId, email.toLowerCase(), hash]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. Sign in (Login)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    res.json({ ...publicUser(user), token: createToken(user.id) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Who is signed in, with their current role from the users table
app.get('/api/me', requireUser(pool), (req, res) => res.json(req.user));

app.listen(process.env.PORT, () => {
  console.log(`Backend running on http://localhost:${process.env.PORT}`);
});