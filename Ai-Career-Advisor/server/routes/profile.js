const express = require('express');
const router = express.Router();
const UserProfile = require('../models/UserProfile');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// GET user profile
router.get('/', authenticateToken, async (req, res) => {
  try {
    console.log('GET profile request for user:', req.user.id);
    
    const profile = await UserProfile.findOne({ userId: req.user.id })
      .populate('userId', 'fullName email');
    
    if (!profile) {
      console.log('No profile found for user:', req.user.id);
      return res.status(404).json({ error: 'Profile not found' });
    }

    console.log('Profile found, onboarded status:', profile.onboarded);
    res.json(profile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
});

// POST/UPDATE user profile
router.post('/', authenticateToken, async (req, res) => {
  try {
    console.log('POST profile request for user:', req.user.id);
    console.log('Request body:', req.body);
    
    const { skills, goals, education, onboarded } = req.body;
    
    // Check if user exists
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update or create profile
    const profile = await UserProfile.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId: req.user.id,
        skills: skills || [],
        careerGoals: goals || '',
        educationDetails: education || {},
        // Only set onboarded if explicitly provided
        ...(typeof onboarded === 'boolean' && { onboarded })
      },
      { 
        new: true, 
        upsert: true,
        runValidators: true 
      }
    );

    console.log('Profile updated successfully, onboarded:', profile.onboarded);
    res.json(profile);
  } catch (error) {
    console.error('Error saving profile:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
});

module.exports = router;
