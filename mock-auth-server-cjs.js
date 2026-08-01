const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  allowedHeaders: 'Content-Type,Authorization'
}));
app.use(bodyParser.json());

// Mock teacher data
const mockTeacher = {
  _id: '1234567890',
  name: 'Teacher Demo',
  email: 'teacher@school.com',
  role: 'teacher',
  createdAt: new Date(),
  updatedAt: new Date()
};

// Teacher login route
app.post('/api/auth/teacher/login', (req, res) => {
  const { username, password } = req.body;
  
  console.log('Login attempt:', { username, password });
  
  // Mock authentication - accept the default credentials
  if (username === 'teacher' && password === 'teacher123') {
    return res.json({
      success: true,
      data: {
        user: mockTeacher,
        token: 'mock-jwt-token'
      }
    });
  } else {
    return res.status(401).json({
      success: false,
      error: 'Invalid username or password'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Mock authentication server running on port ${PORT}`);
  console.log('Use username: teacher and password: teacher123 to log in');
}); 