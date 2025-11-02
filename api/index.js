const express = require('express');
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Test user credentials array
const users = [
    { username: 'admin', password: 'admin123' },
    { username: 'user1', password: 'password1' },
    { username: 'test', password: 'test123' }
];

// POST endpoint for authentication
app.post('/auth/login', (req, res) => {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
        return res.status(400).json({
            success: false,
            message: 'Username and password are required'
        });
    }

    // Check credentials
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        return res.status(200).json({
            success: true,
            message: 'Authentication successful',
            username: user.username
        });
    } else {
        return res.status(401).json({
            success: false,
            message: 'Invalid username or password'
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// Start server
const PORT = process.env.API_PORT || 3000;
app.listen(PORT, () => {
    console.log(`API server running on port ${PORT}`);
});

module.exports = app;
