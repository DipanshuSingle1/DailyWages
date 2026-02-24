const User = require('../models/User');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    try {
        const { name, email, password, role, phone, location, skills, experience } = req.body;

        console.log('Registration request for:', email);

        if (!name || !email || !password || !role || !phone || !location) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        user = new User({
            name, email, password, role, phone, location,
            skills: role === 'worker' ? (skills || []) : [],
            experience: role === 'worker' ? (experience || '') : null
        });

        await user.save();
        console.log('User saved successfully:', email);

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        // Return full user (except password)
        const userResponse = await User.findById(user._id).select('-password');
        res.status(201).json({ token, user: userResponse });
    } catch (err) {
        console.error('Registration Error Details:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        // Return full user (except password)
        const userResponse = await User.findById(user._id).select('-password');
        res.json({ token, user: userResponse });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error('Profile Error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, phone, location, skills, experience } = req.body;

        let user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Update fields
        if (name) user.name = name;
        if (phone) user.phone = phone;
        if (location) user.location = location;

        if (user.role === 'worker') {
            if (skills) user.skills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
            if (experience) user.experience = experience;
        }

        await user.save();

        // Return updated user without password
        const updatedUser = await User.findById(req.user.id).select('-password');
        res.json(updatedUser);
    } catch (err) {
        console.error('Update Profile Error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

module.exports = { register, login, getProfile, updateProfile };
