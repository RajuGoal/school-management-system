import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import jwt from 'jsonwebtoken';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import Teacher from './src/models/Teacher.js';
import Student from './src/models/Student.js';
import Class from './src/models/Class.js';
import Subject from './src/models/Subject.js';
import Assignment from './src/models/Assignment.js';
import Material from './src/models/Material.js';
import Attendance from './src/models/Attendance.js';
import Grade from './src/models/Grade.js';

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'school-management-secret-key';

// Middleware
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    
    // Allow requests from any localhost port for development
    if (origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  allowedHeaders: 'Content-Type,Authorization'
}));
app.use(bodyParser.json());

// Create initial admin user if not exists
const createDefaultAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@school.com' });
    
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@school.com',
        password: 'admin123',
        role: 'admin'
      });
      console.log('Default admin user created');
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
};

// Create a default teacher account for demo purposes
const createDefaultTeacherUser = async () => {
  try {
    console.log('Creating default teacher user...');
    
    // First check if teacher record exists - check by both username and email
    const teacherExists = await Teacher.findOne({ 
      $or: [
        { username: 'teacher' },
        { email: 'teacher@school.com' }
      ]
    });
    const userExists = await User.findOne({ email: 'teacher@school.com' });
    
    console.log('Teacher check:', { 
      teacherModelExists: !!teacherExists, 
      userModelExists: !!userExists 
    });
    
    // If neither exists, create both
    if (!teacherExists && !userExists) {
      console.log('Neither Teacher nor User record exists, creating both...');
      
      // 1. Create user account first
      const newUser = await User.create({
        name: 'Teacher Demo',
        email: 'teacher@school.com',
        password: 'teacher123',
        role: 'teacher'
      });
      
      console.log('User created with ID:', newUser._id);
      
      // 2. Create matching teacher record with reference to user ID
      const teacherData = {
        name: 'Teacher Demo',
        email: 'teacher@school.com',
        username: 'teacher',
        password: 'teacher123',
        phone: '555-123-4567',
        address: '123 School St',
        gender: 'Male',
        dateOfBirth: '1985-01-15',
        joinDate: '2022-06-01',
        qualification: 'M.Ed.',
        experience: 5,
        salary: 50000,
        subject: 'Mathematics',
        employeeId: 'T12345'
      };
      
      const newTeacher = await Teacher.create(teacherData);
      console.log('Teacher created with ID:', newTeacher._id);
      console.log('Default teacher account created successfully');
    } 
    // If user exists but teacher doesn't
    else if (!teacherExists && userExists) {
      console.log('User exists but Teacher model record missing, checking for duplicate email...');
      
      // Double-check if there's already a teacher with this email before creating
      const teacherByEmail = await Teacher.findOne({ email: 'teacher@school.com' });
      
      if (teacherByEmail) {
        console.log('Found teacher with email teacher@school.com but different username.');
        console.log('Skipping teacher creation to avoid duplicate key error.');
        return;
      }
      
      // Create matching teacher record
      const teacherData = {
        name: 'Teacher Demo',
        email: 'teacher@school.com',
        username: 'teacher',
        password: 'teacher123',
        phone: '555-123-4567',
        address: '123 School St',
        gender: 'Male',
        dateOfBirth: '1985-01-15',
        joinDate: '2022-06-01',
        qualification: 'M.Ed.',
        experience: 5,
        salary: 50000,
        subject: 'Mathematics',
        employeeId: 'T12345'
      };
      
      const newTeacher = await Teacher.create(teacherData);
      console.log('Teacher created with ID:', newTeacher._id);
      console.log('Teacher model record created successfully');
    }
    // If teacher exists but user doesn't
    else if (teacherExists && !userExists) {
      console.log('Teacher exists but User record missing, creating now...');
      
      // Create user account
      const newUser = await User.create({
        name: teacherExists.name || 'Teacher Demo',
        email: teacherExists.email || 'teacher@school.com',
        password: 'teacher123', // Use a default password
        role: 'teacher'
      });
      
      console.log('User created with ID:', newUser._id);
      console.log('User record for existing teacher created successfully');
    }
    else {
      console.log('Both Teacher and User records already exist');
    }
  } catch (error) {
    console.error('Error creating default teacher:', error);
    // If error is duplicate key, print more information to help debug
    if (error.code === 11000) {
      console.log('Duplicate key error details:', error.keyValue);
    }
  }
};

// Create a default student account for demo purposes
const createDefaultStudentUser = async () => {
  try {
    const studentExists = await User.findOne({ email: 'student@school.com' });
    
    if (!studentExists) {
      // Create user account
      await User.create({
        name: 'Student Demo',
        email: 'student@school.com',
        password: 'student123',
        role: 'student'
      });
      
      // Create matching student record
      const studentData = {
        name: 'Student Demo',
        rollNumber: 'S12345',
        gender: 'Male',
        dateOfBirth: '2005-03-15',
        joinDate: '2022-09-01',
        grade: '10',
        address: '456 Student Lane',
        email: 'student@school.com',
        phone: '555-987-6543',
        parentName: 'Parent Demo',
        parentPhone: '555-456-7890',
        parentEmail: 'parent@example.com',
        bloodGroup: 'O+',
        emergencyContact: '555-789-1234',
        profileImage: 'https://randomuser.me/api/portraits/men/45.jpg',
        attendance: {
          present: 45,
          absent: 3,
          late: 2,
          percentage: 90
        },
        subjects: [
          { name: 'Mathematics', teacher: 'Mr. Johnson', grade: 'A' },
          { name: 'Science', teacher: 'Ms. Smith', grade: 'B+' },
          { name: 'English', teacher: 'Mr. Davis', grade: 'A-' },
          { name: 'History', teacher: 'Mrs. Wilson', grade: 'B' }
        ],
        fees: [
          { type: 'Tuition Fee', amount: 5000, status: 'Paid', date: '2023-01-15', dueDate: '2023-01-10' },
          { type: 'Library Fee', amount: 500, status: 'Paid', date: '2023-01-15', dueDate: '2023-01-10' },
          { type: 'Lab Fee', amount: 1000, status: 'Unpaid', dueDate: '2023-05-10' }
        ]
      };
      
      await Student.create(studentData);
      console.log('Default student account created');
    }
  } catch (error) {
    console.error('Error creating default student:', error);
  }
};

// Authentication routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    
    // Check if user exists
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }
    
    // Check if password matches
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    
    // Return user and token (excluding password)
    return res.json({
      success: true,
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        },
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error during login'
    });
  }
});

// Teacher login route
app.post('/api/auth/teacher/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Find teacher by username
    const teacher = await Teacher.findOne({ username }).select('+password');
    
    // Check if teacher exists
    if (!teacher) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password'
      });
    }
    
    // Check if password matches
    const isMatch = await teacher.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password'
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: teacher._id, email: teacher.email, role: 'teacher' },
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    
    // Return teacher and token (excluding password)
    return res.json({
      success: true,
      data: {
        user: {
          _id: teacher._id,
          name: teacher.name,
          email: teacher.email,
          role: 'teacher',
          createdAt: teacher.createdAt,
          updatedAt: teacher.updatedAt
        },
        token
      }
    });
  } catch (error) {
    console.error('Teacher login error:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error during login'
    });
  }
});

// Protected routes middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    console.log('Authentication header:', authHeader ? 'Present' : 'Missing');
    
    if (!authHeader) {
      return res.status(401).json({ 
        success: false, 
        error: 'Access denied. No authorization header provided.' 
      });
    }
    
    const token = authHeader && authHeader.split(' ')[1];
    console.log('Token extracted from header:', token ? 'Present' : 'Missing');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: 'Access denied. No token provided.' 
      });
    }
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      console.log('Token verified successfully for user:', decoded.email, 'role:', decoded.role);
      
      // Validate ObjectId format before querying the database
      const mongoose = await import('mongoose');
      const { Types } = mongoose;
      
      if (decoded.id && !Types.ObjectId.isValid(decoded.id)) {
        console.log('Invalid ObjectId format:', decoded.id);
        return res.status(400).json({
          success: false,
          error: 'Invalid user ID format'
        });
      }
      
      let userFound = false;
      
      // Check based on role
      if (decoded.role === 'teacher') {
        // For teachers, check Teacher model first, then User if needed
        if (decoded.id && Types.ObjectId.isValid(decoded.id)) {
          const teacher = await Teacher.findById(decoded.id);
          
          if (teacher) {
            userFound = true;
            console.log('Teacher found by ID:', decoded.id);
          } else if (decoded.email) {
            // Try finding by email instead
            const teacherByEmail = await Teacher.findOne({ email: decoded.email });
            
            if (teacherByEmail) {
              userFound = true;
              console.log('Teacher found by email:', decoded.email);
            } else {
              // As a last resort, check User table
              const user = await User.findOne({ email: decoded.email, role: 'teacher' });
              
              if (user) {
                userFound = true;
                console.log('Teacher found in User table by email:', decoded.email);
              } else {
                console.log('No teacher record found by ID or email');
              }
            }
          }
        }
      } else {
        // For non-teacher roles, just check User model
        if (decoded.id && Types.ObjectId.isValid(decoded.id)) {
          const user = await User.findById(decoded.id);
          
          if (user) {
            userFound = true;
            console.log('User found by ID:', decoded.id);
          } else if (decoded.email) {
            const userByEmail = await User.findOne({ email: decoded.email });
            
            if (userByEmail) {
              userFound = true;
              console.log('User found by email:', decoded.email);
            } else {
              console.log('No user record found by ID or email');
            }
          }
        }
      }
      
      if (!userFound) {
        console.log('Authentication failed: No corresponding user record found');
        return res.status(404).json({
          success: false,
          error: 'User account not found'
        });
      }
      
      // Authentication passed, set user data for route handlers
      req.user = decoded;
      next();
    } catch (jwtError) {
      console.error('JWT verification failed:', jwtError.message);
      return res.status(403).json({ 
        success: false, 
        error: 'Invalid or expired token.' 
      });
    }
  } catch (err) {
    console.error('Authentication error:', err);
    return res.status(500).json({ 
      success: false, 
      error: 'Server error during authentication.' 
    });
  }
};

// Teacher Routes
// GET all teachers
app.get('/api/teachers', authenticateToken, async (req, res) => {
  try {
    const teachers = await Teacher.find({}).sort({ name: 1 });
    return res.status(200).json({ success: true, data: teachers });
  } catch (error) {
    console.error('Error fetching teachers:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// GET teacher by ID
app.get('/api/teachers/:id', authenticateToken, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }
    
    return res.status(200).json({ success: true, data: teacher });
  } catch (error) {
    console.error('Error fetching teacher:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// CREATE new teacher
app.post('/api/teachers', authenticateToken, async (req, res) => {
  try {
    console.log('Received request to create teacher:', JSON.stringify(req.body, null, 2));
    console.log('Request from user:', req.user?.email);
    
    // First, check if we need to create a user account for this teacher
    if (!req.body.email) {
      console.log('Email is required but not provided');
      return res.status(400).json({ 
        success: false, 
        message: 'Email is required' 
      });
    }
    
    // Check if employee ID is provided
    if (!req.body.employeeId) {
      console.log('Employee ID is required but not provided');
      return res.status(400).json({ 
        success: false, 
        message: 'Employee ID is required' 
      });
    }
    
    // Check all required fields
    const requiredFields = ['name', 'email', 'username', 'password', 'phone', 'address', 'gender', 'dateOfBirth', 
                          'joinDate', 'qualification', 'subject', 'employeeId'];
    
    const missingFields = requiredFields.filter(field => !req.body[field]);
    if (missingFields.length > 0) {
      console.log('Missing required fields:', missingFields);
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }
    
    // Check if teacher with this email already exists
    const existingTeacher = await Teacher.findOne({ email: req.body.email });
    if (existingTeacher) {
      console.log('Teacher with this email already exists:', req.body.email);
      return res.status(400).json({ 
        success: false, 
        message: 'Teacher with this email already exists' 
      });
    }
    
    // Check if teacher with this employee ID already exists
    const existingEmployeeId = await Teacher.findOne({ employeeId: req.body.employeeId });
    if (existingEmployeeId) {
      console.log('Teacher with this employee ID already exists:', req.body.employeeId);
      return res.status(400).json({ 
        success: false, 
        message: 'Teacher with this employee ID already exists' 
      });
    }
    
    // Check if teacher with this username already exists
    const existingUsername = await Teacher.findOne({ username: req.body.username });
    if (existingUsername) {
      console.log('Teacher with this username already exists:', req.body.username);
      return res.status(400).json({ 
        success: false, 
        message: 'Teacher with this username already exists' 
      });
    }
    
    // Check if email is already used by a user
    const existingUser = await User.findOne({ email: req.body.email });
    if (!existingUser) {
      console.log('Creating new user account for teacher:', req.body.name);
      // Create user account for teacher if it doesn't exist
      await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password, // Use the same password
        role: 'teacher'
      });
      console.log('User account created successfully');
    } else {
      console.log('User with this email already exists:', req.body.email);
    }
    
    console.log('Creating teacher record with data:', JSON.stringify(req.body, null, 2));
    
    // Ensure numeric fields are numbers
    if (typeof req.body.experience !== 'undefined') {
      req.body.experience = Number(req.body.experience); 
      if (isNaN(req.body.experience)) {
        console.log('Experience is not a valid number:', req.body.experience);
        return res.status(400).json({
          success: false,
          message: 'Experience must be a valid number'
        });
      }
    } else {
      req.body.experience = 0; // Default value
    }
    
    if (typeof req.body.salary !== 'undefined') {
      req.body.salary = Number(req.body.salary);
      if (isNaN(req.body.salary)) {
        console.log('Salary is not a valid number:', req.body.salary);
        return res.status(400).json({
          success: false,
          message: 'Salary must be a valid number'
        });
      }
    } else {
      req.body.salary = 0; // Default value
    }
    
    // Create teacher record
    const teacher = await Teacher.create(req.body);
    
    console.log('Teacher created successfully:', JSON.stringify(teacher, null, 2));
    return res.status(201).json({ success: true, data: teacher });
  } catch (error) {
    console.error('Error creating teacher:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000 && error.keyValue) {
      const field = Object.keys(error.keyValue)[0];
      console.log('Duplicate key error for field:', field);
      return res.status(400).json({ 
        success: false, 
        message: `A teacher with this ${field} already exists` 
      });
    }
    
    // Log additional details for validation errors
    if (error.name === 'ValidationError') {
      console.log('Validation error details:', error.errors);
      const errorMessages = Object.keys(error.errors).map(key => {
        return `${key}: ${error.errors[key].message}`;
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errorMessages
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// UPDATE teacher
app.put('/api/teachers/:id', authenticateToken, async (req, res) => {
  try {
    // Find and update the teacher
    const teacher = await Teacher.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }
    
    // If email is being updated, update the user account as well
    if (req.body.email) {
      await User.findOneAndUpdate(
        { email: teacher.email }, 
        { email: req.body.email, name: req.body.name }
      );
    }
    
    return res.status(200).json({ success: true, data: teacher });
  } catch (error) {
    console.error('Error updating teacher:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// DELETE teacher
app.delete('/api/teachers/:id', authenticateToken, async (req, res) => {
  try {
    // Find teacher to get email
    const teacher = await Teacher.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }
    
    // Delete teacher record
    await Teacher.findByIdAndDelete(req.params.id);
    
    // Delete associated user account
    await User.findOneAndDelete({ email: teacher.email });
    
    return res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error('Error deleting teacher:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Student Routes
// GET all students
app.get('/api/students', authenticateToken, async (req, res) => {
  try {
    const students = await Student.find({}).sort({ name: 1 });
    return res.status(200).json({ success: true, data: students });
  } catch (error) {
    console.error('Error fetching students:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// GET student profile (for student dashboard)
app.get('/api/students/profile', authenticateToken, async (req, res) => {
  try {
    // Only allow students to access their own profile
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        error: 'Only students can access their own profile'
      });
    }
    
    const student = await Student.findOne({ email: req.user.email });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student profile not found'
      });
    }
    
    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    console.error('Error fetching student profile:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// GET student by ID
app.get('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    console.error('Error fetching student:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// CREATE new student
app.post('/api/students', authenticateToken, async (req, res) => {
  try {
    console.log('Received request to create student:', JSON.stringify(req.body, null, 2));
    
    // Check all required fields
    const requiredFields = ['name', 'rollNumber', 'gender', 'dateOfBirth', 'joinDate', 
                          'grade', 'address', 'email', 'phone', 'parentName', 
                          'parentPhone', 'parentEmail', 'bloodGroup', 'emergencyContact'];
    
    const missingFields = requiredFields.filter(field => !req.body[field]);
    if (missingFields.length > 0) {
      console.log('Missing required fields:', missingFields);
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }
    
    // Check if student with this email already exists
    const existingEmail = await Student.findOne({ email: req.body.email });
    if (existingEmail) {
      console.log('Student with this email already exists:', req.body.email);
      return res.status(400).json({ 
        success: false, 
        message: 'Student with this email already exists' 
      });
    }
    
    // Check if student with this roll number already exists
    const existingRollNumber = await Student.findOne({ rollNumber: req.body.rollNumber });
    if (existingRollNumber) {
      console.log('Student with this roll number already exists:', req.body.rollNumber);
      return res.status(400).json({ 
        success: false, 
        message: 'Student with this roll number already exists' 
      });
    }
    
    // Create student record
    const student = await Student.create(req.body);
    
    console.log('Student created successfully:', JSON.stringify(student, null, 2));
    return res.status(201).json({ success: true, data: student });
  } catch (error) {
    console.error('Error creating student:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000 && error.keyValue) {
      const field = Object.keys(error.keyValue)[0];
      console.log('Duplicate key error for field:', field);
      return res.status(400).json({ 
        success: false, 
        message: `A student with this ${field} already exists` 
      });
    }
    
    // Log additional details for validation errors
    if (error.name === 'ValidationError') {
      console.log('Validation error details:', error.errors);
      const errorMessages = Object.keys(error.errors).map(key => {
        return `${key}: ${error.errors[key].message}`;
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errorMessages
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// UPDATE student
app.put('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    // Find and update the student
    const student = await Student.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    console.error('Error updating student:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// UPDATE student profile image
app.put('/api/students/:id/profile-image', authenticateToken, async (req, res) => {
  try {
    // Verify that this student belongs to the current user 
    // or that the user is an admin (for school admins to update student photos)
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    // Check permissions - only allow if student owns the profile or user is admin
    if (req.user.role !== 'admin' && student.email !== req.user.email) {
      return res.status(403).json({ 
        success: false, 
        message: 'You do not have permission to update this profile' 
      });
    }
    
    // For a real implementation, you would:
    // 1. Use a middleware like multer to handle the file upload
    // 2. Upload the file to a storage service (like AWS S3, Firebase Storage, etc.)
    // 3. Update the student record with the URL to the uploaded file
    //
    // For this demo, we'll simulate this by pretending to store an image URL
    
    // Generate a mock profile image URL (in a real app, this would be the URL from your storage service)
    const mockImageUrl = `https://randomuser.me/api/portraits/${student.gender === 'Male' ? 'men' : 'women'}/${Math.floor(Math.random() * 100)}.jpg`;
    
    // Update the student with the new profile image URL
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { profileImage: mockImageUrl },
      { new: true }
    );
    
    return res.status(200).json({ 
      success: true, 
      data: { 
        profileImage: updatedStudent.profileImage 
      } 
    });
  } catch (error) {
    console.error('Error updating student profile image:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// DELETE student
app.delete('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    await Student.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Class API Routes
// Get all classes
app.get('/api/classes', authenticateToken, async (req, res) => {
  try {
    const classes = await Class.find().sort({ name: 1 });
    
    res.json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Get classes for student
app.get('/api/classes/student', authenticateToken, async (req, res) => {
  try {
    // Only allow students to access their classes
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        error: 'Only students can access this endpoint'
      });
    }
    
    // Find student to get their grade
    const student = await Student.findOne({ email: req.user.email });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }
    
    // Find classes for student's grade
    const classes = await Class.find({ grade: student.grade })
      .populate('subjects')
      .sort({ name: 1 });
    
    return res.json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error('Error fetching student classes:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching classes'
    });
  }
});

// Get single class
app.get('/api/classes/:id', authenticateToken, async (req, res) => {
  try {
    const classItem = await Class.findById(req.params.id);
    
    if (!classItem) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    res.json({
      success: true,
      data: classItem
    });
  } catch (error) {
    console.error('Error fetching class:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Create new class
app.post('/api/classes', authenticateToken, async (req, res) => {
  try {
    const newClass = await Class.create(req.body);
    
    res.status(201).json({
      success: true,
      data: newClass
    });
  } catch (error) {
    console.error('Error creating class:', error);
    
    // Check for duplicate class name error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'A class with this name already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Update class
app.put('/api/classes/:id', authenticateToken, async (req, res) => {
  try {
    const classItem = await Class.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!classItem) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    res.json({
      success: true,
      data: classItem
    });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Delete class
app.delete('/api/classes/:id', authenticateToken, async (req, res) => {
  try {
    const classItem = await Class.findById(req.params.id);
    
    if (!classItem) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    await Class.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Subject API Routes
// Get all subjects
app.get('/api/subjects', authenticateToken, async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });
    
    res.json({
      success: true,
      count: subjects.length,
      data: subjects
    });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Get single subject
app.get('/api/subjects/:id', authenticateToken, async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    
    if (!subject) {
      return res.status(404).json({
        success: false,
        error: 'Subject not found'
      });
    }

    res.json({
      success: true,
      data: subject
    });
  } catch (error) {
    console.error('Error fetching subject:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Create new subject
app.post('/api/subjects', authenticateToken, async (req, res) => {
  try {
    console.log('Creating new subject with data:', req.body);
    const newSubject = await Subject.create(req.body);
    
    res.status(201).json({
      success: true,
      data: newSubject
    });
  } catch (error) {
    console.error('Error creating subject:', error);
    
    // Check for duplicate subject code error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'A subject with this code already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Update subject
app.put('/api/subjects/:id', authenticateToken, async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!subject) {
      return res.status(404).json({
        success: false,
        error: 'Subject not found'
      });
    }

    res.json({
      success: true,
      data: subject
    });
  } catch (error) {
    console.error('Error updating subject:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Delete subject
app.delete('/api/subjects/:id', authenticateToken, async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    
    if (!subject) {
      return res.status(404).json({
        success: false,
        error: 'Subject not found'
      });
    }

    await Subject.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting subject:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Sample protected route
app.get('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    return res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Assignments Routes
// GET all assignments or filter by class
app.get('/api/assignments', authenticateToken, async (req, res) => {
  try {
    const { class: classId } = req.query;
    
    let query = {};
    
    // If teacher role, only show assignments created by this teacher
    if (req.user.role === 'teacher') {
      query.teacher = req.user.id;
    }
    
    // If classId provided, filter by class
    if (classId) {
      query.class = classId;
    }
    
    const assignments = await Assignment.find(query)
      .populate('class', 'name grade section')
      .sort({ dueDate: -1 });

    // Calculate submission stats
    const processedAssignments = assignments.map(assignment => {
      const totalStudents = assignment.submissions?.length || 0;
      const submissionsReceived = assignment.submissions?.filter(
        sub => sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'late'
      ).length || 0;
      
      return {
        _id: assignment._id,
        title: assignment.title,
        description: assignment.description,
        classId: assignment.class._id,
        class: `Grade ${assignment.class.grade} ${assignment.class.section}`,
        dueDate: assignment.dueDate,
        status: assignment.status,
        submissionsReceived,
        totalStudents,
        maxMarks: assignment.maxMarks
      };
    });
    
    return res.json({
      success: true,
      data: processedAssignments
    });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching assignments'
    });
  }
});

// GET assignments for student
app.get('/api/assignments/student', authenticateToken, async (req, res) => {
  try {
    // Only allow students to access their assignments
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        error: 'Only students can access this endpoint'
      });
    }
    
    const { class: classId } = req.query;
    
    // Find student to get their grade
    const student = await Student.findOne({ email: req.user.email });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }
    
    let query = {};
    
    // If classId provided, filter by class
    if (classId) {
      query.class = classId;
    } else {
      // Otherwise, get all assignments for student's grade
      const classes = await Class.find({ grade: student.grade });
      const classIds = classes.map(c => c._id);
      query.class = { $in: classIds };
    }
    
    const assignments = await Assignment.find(query)
      .populate('class', 'name grade section')
      .populate('subject', 'name')
      .populate('teacher', 'name')
      .sort({ dueDate: -1 });
    
    // Process assignments with submission status for this student
    const processedAssignments = assignments.map(assignment => {
      // Check if student has submitted this assignment
      const studentSubmission = assignment.submissions?.find(
        sub => sub.studentId.toString() === req.user.id
      );
      
      const status = studentSubmission 
        ? studentSubmission.status 
        : new Date(assignment.dueDate) < new Date() 
          ? 'late' 
          : 'pending';
      
      return {
        _id: assignment._id,
        title: assignment.title,
        description: assignment.description,
        class: assignment.class,
        subject: assignment.subject,
        teacher: assignment.teacher,
        dueDate: assignment.dueDate,
        maxMarks: assignment.maxMarks,
        status,
        submissionStatus: studentSubmission ? {
          status: studentSubmission.status,
          submittedOn: studentSubmission.submittedOn,
          grade: studentSubmission.grade,
          feedback: studentSubmission.feedback,
          fileUrl: studentSubmission.fileUrl,
          fileName: studentSubmission.fileName
        } : undefined
      };
    });
    
    return res.json({
      success: true,
      data: processedAssignments
    });
  } catch (error) {
    console.error('Error fetching student assignments:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching assignments'
    });
  }
});

// POST create new assignment
app.post('/api/assignments', authenticateToken, async (req, res) => {
  try {
    // Check if user is teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        error: 'Only teachers can create assignments'
      });
    }
    
    const assignmentData = {
      ...req.body,
      teacher: req.user.id,
      submissions: [] // Initialize empty submissions array
    };
    
    // Create the assignment
    const assignment = await Assignment.create(assignmentData);
    
    return res.status(201).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    console.error('Error creating assignment:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000 && error.keyValue) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({
        success: false,
        error: `An assignment with this ${field} already exists`
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Server error while creating assignment'
    });
  }
});

// GET single assignment by ID
app.get('/api/assignments/:id', authenticateToken, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('class', 'name grade section')
      .populate('teacher', 'name');
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }
    
    return res.json({
      success: true,
      data: assignment
    });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching assignment'
    });
  }
});

// PUT update assignment
app.put('/api/assignments/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        error: 'Only teachers can update assignments'
      });
    }
    
    // Find assignment
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }
    
    // Check if teacher owns the assignment
    if (assignment.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own assignments'
      });
    }
    
    // Update the assignment
    const updatedAssignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    return res.json({
      success: true,
      data: updatedAssignment
    });
  } catch (error) {
    console.error('Error updating assignment:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while updating assignment'
    });
  }
});

// DELETE assignment
app.delete('/api/assignments/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        error: 'Only teachers can delete assignments'
      });
    }
    
    // Find assignment
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }
    
    // Check if teacher owns the assignment
    if (assignment.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only delete your own assignments'
      });
    }
    
    // Delete the assignment
    await Assignment.findByIdAndDelete(req.params.id);
    
    return res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting assignment:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while deleting assignment'
    });
  }
});

// POST submit assignment (for students)
app.post('/api/assignments/submit', authenticateToken, async (req, res) => {
  try {
    // Check if user is student
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        error: 'Only students can submit assignments'
      });
    }
    
    const { assignmentId, submissionText, fileName, fileUrl } = req.body;
    
    if (!assignmentId) {
      return res.status(400).json({
        success: false,
        error: 'Assignment ID is required'
      });
    }
    
    // Find the assignment
    const assignment = await Assignment.findById(assignmentId);
    
    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }
    
    // Find the student
    const student = await Student.findOne({ email: req.user.email });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }
    
    // Check if submission is late
    const isLate = new Date(assignment.dueDate) < new Date();
    
    // Check if student has already submitted
    const existingSubmissionIndex = assignment.submissions?.findIndex(
      s => s.studentId.toString() === student._id.toString()
    );
    
    const submission = {
      studentId: student._id,
      studentName: student.name,
      status: isLate ? 'late' : 'submitted',
      submittedOn: new Date(),
      submissionText,
      fileName,
      fileUrl
    };
    
    // If student has already submitted, update their submission
    if (existingSubmissionIndex > -1 && assignment.submissions) {
      assignment.submissions[existingSubmissionIndex] = {
        ...assignment.submissions[existingSubmissionIndex],
        ...submission
      };
    } else {
      // Otherwise add a new submission
      if (!assignment.submissions) {
        assignment.submissions = [];
      }
      assignment.submissions.push(submission);
    }
    
    // Update assignment status if all enrolled students have submitted
    // (In a real app, we would check this more thoroughly)
    
    await assignment.save();
    
    return res.status(200).json({
      success: true,
      data: {
        message: 'Assignment submitted successfully',
        status: isLate ? 'late' : 'submitted'
      }
    });
  } catch (error) {
    console.error('Error submitting assignment:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while submitting assignment'
    });
  }
});

// Teaching Materials Routes
// GET all materials or filter by class/teacher
app.get('/api/materials', authenticateToken, async (req, res) => {
  try {
    const { class: classId } = req.query;
    
    let query = {};
    
    // If teacher role, only show materials created by this teacher
    if (req.user.role === 'teacher') {
      query.teacher = req.user.id;
    }
    
    // If classId provided, filter by class
    if (classId) {
      query.class = classId;
    }
    
    const materials = await Material.find(query)
      .populate('class', 'name grade section')
      .populate('subject', 'name')
      .sort({ createdAt: -1 });
    
    return res.json({
      success: true,
      data: materials
    });
  } catch (error) {
    console.error('Error fetching materials:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching materials'
    });
  }
});

// POST create new material
app.post('/api/materials', authenticateToken, async (req, res) => {
  try {
    // Check if user is teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        error: 'Only teachers can upload materials'
      });
    }
    
    const materialData = {
      ...req.body,
      teacher: req.user.id
    };
    
    // In a real app, file upload would be handled here
    // We'd generate fileUrl, fileSize, fileName, etc.
    
    // Create the material
    const material = await Material.create(materialData);
    
    return res.status(201).json({
      success: true,
      data: material
    });
  } catch (error) {
    console.error('Error creating material:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: messages
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Server error while creating material'
    });
  }
});

// GET single material by ID
app.get('/api/materials/:id', authenticateToken, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
      .populate('class', 'name grade section')
      .populate('subject', 'name')
      .populate('teacher', 'name');
    
    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found'
      });
    }
    
    return res.json({
      success: true,
      data: material
    });
  } catch (error) {
    console.error('Error fetching material:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching material'
    });
  }
});

// PUT update material
app.put('/api/materials/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        error: 'Only teachers can update materials'
      });
    }
    
    // Find material
    const material = await Material.findById(req.params.id);
    
    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found'
      });
    }
    
    // Check if teacher owns the material
    if (material.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own materials'
      });
    }
    
    // Update the material
    const updatedMaterial = await Material.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    return res.json({
      success: true,
      data: updatedMaterial
    });
  } catch (error) {
    console.error('Error updating material:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while updating material'
    });
  }
});

// DELETE material
app.delete('/api/materials/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        error: 'Only teachers can delete materials'
      });
    }
    
    // Find material
    const material = await Material.findById(req.params.id);
    
    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found'
      });
    }
    
    // Check if teacher owns the material
    if (material.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only delete your own materials'
      });
    }
    
    // Delete the material
    await Material.findByIdAndDelete(req.params.id);
    
    // In a real app, we would also delete the file from storage here
    
    return res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting material:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while deleting material'
    });
  }
});

// POST track material download
app.post('/api/materials/:id/download', authenticateToken, async (req, res) => {
  try {
    // Find material and increment download count
    const material = await Material.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    
    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found'
      });
    }
    
    return res.json({
      success: true,
      data: { downloads: material.downloads }
    });
  } catch (error) {
    console.error('Error tracking material download:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while tracking download'
    });
  }
});

// Student fees - Get fees for a student
app.get('/students/fees', authenticateToken, async (req, res) => {
  try {
    // In a production app, you'd fetch the student's actual fees
    // For demo purposes, we'll generate sample fee data
    
    // Get current date for fee generation
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    
    // Generate sample fees
    const fees = [
      {
        id: `TF-${currentYear}-001`,
        name: 'Tuition Fees - Fall Semester',
        amount: 2500,
        dueDate: new Date(currentYear, 7, 15).toISOString(), // August 15
        status: 'paid',
        paidOn: new Date(currentYear, 7, 10).toISOString(), // August 10
        paymentMethod: 'Online Banking',
        receiptNo: `REC-${currentYear}-0012`,
        category: 'Tuition',
        semester: 'Fall',
        description: 'Regular tuition fees for Fall semester',
      },
      {
        id: `LF-${currentYear}-001`,
        name: 'Laboratory Fees',
        amount: 500,
        dueDate: new Date(currentYear, 7, 20).toISOString(), // August 20
        status: 'paid',
        paidOn: new Date(currentYear, 7, 18).toISOString(), // August 18
        paymentMethod: 'Credit Card',
        receiptNo: `REC-${currentYear}-0024`,
        category: 'Laboratory',
        semester: 'Fall',
        description: 'Fee for science laboratory usage',
      },
      {
        id: `EF-${currentYear}-001`,
        name: 'Examination Fees',
        amount: 300,
        dueDate: new Date(currentYear, 9, 5).toISOString(), // October 5
        status: 'paid',
        paidOn: new Date(currentYear, 9, 2).toISOString(), // October 2
        paymentMethod: 'Cash',
        receiptNo: `REC-${currentYear}-0115`,
        category: 'Examination',
        semester: 'Fall',
        description: 'Mid-term examination fees',
      },
      {
        id: `BF-${currentYear}-001`,
        name: 'Library Fees',
        amount: 150,
        dueDate: new Date(currentYear, 9, 15).toISOString(), // October 15
        status: 'paid',
        paidOn: new Date(currentYear, 9, 12).toISOString(), // October 12
        paymentMethod: 'Online Banking',
        receiptNo: `REC-${currentYear}-0178`,
        category: 'Library',
        semester: 'Fall',
        description: 'Annual library membership fees',
      },
      {
        id: `TF-${currentYear}-002`,
        name: 'Tuition Fees - Spring Semester',
        amount: 2500,
        dueDate: new Date(currentYear + 1, 0, 15).toISOString(), // January 15 next year
        status: 'pending',
        category: 'Tuition',
        semester: 'Spring',
        description: 'Regular tuition fees for Spring semester',
      },
      {
        id: `AF-${currentYear}-001`,
        name: 'Activity Fees',
        amount: 200,
        dueDate: new Date(currentYear, currentMonth - 1, 10).toISOString(), // Last month, making it overdue
        status: 'overdue',
        category: 'Activities',
        semester: 'Fall',
        description: 'Fee for extracurricular activities',
      },
    ];

    // Calculate payment history (last 6 months)
    const paymentHistory = [];
    for (let i = 5; i >= 0; i--) {
      const month = new Date(currentYear, currentMonth - i, 1);
      const monthName = month.toLocaleString('default', { month: 'short' });
      
      // Let's simulate some payment amounts
      let amount = 0;
      if (i === 5) amount = 1000; // 5 months ago
      if (i === 4) amount = 800;  // 4 months ago
      if (i === 3) amount = 1200; // 3 months ago
      if (i === 2) amount = 600;  // 2 months ago
      if (i === 1) amount = 1500; // Last month
      if (i === 0) amount = 800;  // Current month
      
      paymentHistory.push({ month: monthName, amount });
    }

    // Calculate fee breakdown by category
    const categories = fees.reduce((acc, fee) => {
      const category = fee.category || 'Other';
      if (!acc[category]) acc[category] = 0;
      acc[category] += fee.amount;
      return acc;
    }, {});
    
    const feesBreakdown = Object.entries(categories).map(([category, amount]) => ({
      category,
      amount
    }));

    // Calculate totals
    const totalFees = fees.reduce((sum, fee) => sum + fee.amount, 0);
    const totalPaid = fees.filter(fee => fee.status === 'paid').reduce((sum, fee) => sum + fee.amount, 0);
    const totalDue = totalFees - totalPaid;
    const totalOverdue = fees.filter(fee => fee.status === 'overdue').reduce((sum, fee) => sum + fee.amount, 0);
    
    // Get next payment due
    const pendingFees = fees.filter(fee => fee.status === 'pending').sort((a, b) => 
      new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );
    
    const nextPaymentDate = pendingFees.length > 0 ? pendingFees[0].dueDate : '';
    const nextPaymentAmount = pendingFees.length > 0 ? pendingFees[0].amount : 0;

    // Create summary
    const summary = {
      totalFees,
      totalPaid,
      totalDue,
      totalOverdue,
      nextPaymentDate,
      nextPaymentAmount,
      paymentHistory,
      feesBreakdown
    };

    return res.json({
      success: true,
      data: {
        fees,
        summary
      }
    });
  } catch (error) {
    console.error('Error fetching student fees:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Student fees - Process a payment
app.post('/students/fees', authenticateToken, async (req, res) => {
  try {
    const { feeId, paymentMethod, amount } = req.body;

    if (!feeId || !paymentMethod || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment details'
      });
    }

    // In a production app, you would process the payment and update the database
    // For demo purposes, we'll simulate a successful payment
    const receiptNo = `REC-${Date.now()}`;

    return res.json({
      success: true,
      data: {
        receiptNo,
        paymentId: `PAY-${Date.now()}`,
        status: 'completed',
        paidOn: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error processing payment:', error);
    return res.status(500).json({
      success: false,
      message: 'Payment processing failed',
      error: error.message
    });
  }
});

// Admin Dashboard Statistics
app.get('/api/admin/dashboard', authenticateToken, async (req, res) => {
  try {
    // Verify user is an admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized access to admin dashboard'
      });
    }
    
    // Get counts from each collection
    const teacherCount = await Teacher.countDocuments();
    const studentCount = await Student.countDocuments();
    const classCount = await Class.countDocuments();
    
    // Calculate today's attendance percentage
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Get all attendance records for today
    const attendance = await Attendance.find({
      date: { $gte: today, $lt: tomorrow }
    });
    
    // Calculate attendance percentage if there are records
    let attendanceToday = 0;
    if (attendance.length > 0) {
      const presentCount = attendance.filter(record => record.status === 'present').length;
      attendanceToday = Math.round((presentCount / attendance.length) * 100);
    }
    
    // Get count of pending/active assignments
    const pendingAssignments = await Assignment.countDocuments({ 
      dueDate: { $gte: new Date() }
    });
    
    // Get recent activities (latest 5)
    const activities = [];
    
    // Get recent student registrations
    const recentStudents = await Student.find()
      .sort({ createdAt: -1 })
      .limit(2)
      .select('name createdAt');
      
    recentStudents.forEach(student => {
      activities.push({
        id: `student-${student._id}`,
        user: student.name,
        action: 'registered as a new student',
        time: student.createdAt,
        type: 'student'
      });
    });
    
    // Get recent assignments
    const recentAssignments = await Assignment.find()
      .sort({ createdAt: -1 })
      .limit(2)
      .populate('teacher', 'name')
      .select('title createdAt teacher');
      
    recentAssignments.forEach(assignment => {
      activities.push({
        id: `assignment-${assignment._id}`,
        user: assignment.teacher ? assignment.teacher.name : 'Teacher',
        action: `created assignment "${assignment.title}"`,
        time: assignment.createdAt,
        type: 'teacher'
      });
    });
    
    // Get recent material uploads
    const recentMaterials = await Material.find()
      .sort({ createdAt: -1 })
      .limit(1)
      .populate('uploadedBy', 'name')
      .select('title createdAt uploadedBy');
      
    recentMaterials.forEach(material => {
      activities.push({
        id: `material-${material._id}`,
        user: material.uploadedBy ? material.uploadedBy.name : 'Teacher',
        action: `uploaded material "${material.title}"`,
        time: material.createdAt,
        type: 'teacher'
      });
    });
    
    // Sort activities by time (most recent first)
    activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    
    // Calculate subject performance data
    const subjects = await Subject.find().select('name');
    const grades = await Grade.find().select('subject score');
    
    const subjectPerformance = [];
    
    // Group grades by subject and calculate average scores
    for (const subject of subjects) {
      const subjectGrades = grades.filter(grade => 
        grade.subject && grade.subject.toString() === subject._id.toString()
      );
      
      if (subjectGrades.length > 0) {
        const avgScore = subjectGrades.reduce((sum, grade) => sum + grade.score, 0) / subjectGrades.length;
        subjectPerformance.push({
          subject: subject.name,
          avgScore: Math.round(avgScore)
        });
      }
    }
    
    // Use placeholder data if no real data is available yet
    if (subjectPerformance.length === 0) {
      subjectPerformance.push(
        { subject: 'Mathematics', avgScore: 78 },
        { subject: 'Science', avgScore: 82 },
        { subject: 'History', avgScore: 74 },
        { subject: 'English', avgScore: 85 },
        { subject: 'Physics', avgScore: 79 }
      );
    }
    
    // Return the aggregated dashboard data
    return res.json({
      success: true,
      data: {
        stats: {
          totalTeachers: teacherCount,
          totalStudents: studentCount,
          totalClasses: classCount,
          attendanceToday: attendanceToday,
          pendingAssignments: pendingAssignments,
          // Budget is typically stored elsewhere, using placeholder for now
          budget: 75000,
          budgetSpent: 52000, 
          budgetRemaining: 23000
        },
        activities: activities,
        performanceMetrics: subjectPerformance
      }
    });
    
  } catch (error) {
    console.error('Error fetching admin dashboard data:', error);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching dashboard data'
    });
  }
});

// Initialize app
async function startServer() {
  try {
    // Connect to MongoDB first
    await connectDB();
    console.log('MongoDB connected successfully');
    
    // Then create default admin user
    await createDefaultAdminUser();
    
    // Create default teacher user
    await createDefaultTeacherUser();
    
    // Create default student user
    await createDefaultStudentUser();
    
    // Start the server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer(); 