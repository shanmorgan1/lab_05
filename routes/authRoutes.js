const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Temporary in-memory storage
const users = [];

// Register Route
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  // Check if email already exists
  const existingUser = users.find(
    (user) => user.email === email
  );

  if (existingUser) {
    return res.status(400).json({
      message: 'Email already registered'
    });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = {
    id: users.length + 1,
    name,
    email,
    password: hashedPassword
  };

  users.push(newUser);

  // Create JWT
  const token = jwt.sign(
    {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.status(201).json({
    message: 'User registered successfully',
    token
  });
});

// Login Route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // Find user
  const user = users.find(
    (user) => user.email === email
  );

  if (!user) {
    return res.status(400).json({
      message: 'Invalid credentials'
    });
  }

  // Compare passwords
  const isMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!isMatch) {
    return res.status(400).json({
      message: 'Invalid credentials'
    });
  }

  // Create JWT
  const token = jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({
    message: 'Login successful',
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    },
    token
  });
});

module.exports = router;