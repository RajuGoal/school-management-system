// Create teacher account in database
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Teacher from './src/models/Teacher.js';

dotenv.config();

// Match the MongoDB URI used in server.js
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/school-management-system';

async function createTeacherAccount() {
  try {
    console.log('Connecting to MongoDB...');
    console.log('MongoDB URI:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected successfully');
    
    // Create user account first
    console.log('Creating User record for teacher...');
    const userData = {
      name: 'Teacher Demo',
      email: 'teacher@school.com',
      password: 'teacher123',
      role: 'teacher'
    };
    
    // Check if user already exists
    let user = await User.findOne({ email: userData.email });
    
    if (!user) {
      console.log('User does not exist, creating new user...');
      try {
        user = await User.create(userData);
        console.log('User created with ID:', user._id);
      } catch (userError) {
        console.error('Error creating user:', userError);
        throw userError;
      }
    } else {
      console.log('User already exists with ID:', user._id);
    }
    
    // Now create teacher record
    console.log('Creating Teacher record...');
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
    
    // Check if teacher already exists
    console.log('Checking if teacher exists...');
    let teacher = await Teacher.findOne({ username: teacherData.username });
    console.log('Teacher exists?', !!teacher);
    
    if (!teacher) {
      console.log('Teacher does not exist, creating new teacher...');
      try {
        teacher = await Teacher.create(teacherData);
        console.log('Teacher created with ID:', teacher._id);
      } catch (teacherError) {
        console.error('Error creating teacher:', teacherError);
        if (teacherError.name === 'ValidationError') {
          for (let field in teacherError.errors) {
            console.error(`Validation error in field ${field}:`, teacherError.errors[field].message);
          }
        }
        throw teacherError;
      }
    } else {
      console.log('Teacher already exists with ID:', teacher._id);
    }
    
    // Verify the records were created
    const verifyUser = await User.findOne({ email: userData.email });
    const verifyTeacher = await Teacher.findOne({ username: teacherData.username });
    
    console.log('Verification results:');
    console.log('- User found:', !!verifyUser);
    console.log('- Teacher found:', !!verifyTeacher);
    
    if (verifyUser && verifyTeacher) {
      console.log('Successfully set up teacher account');
      console.log('Teacher login credentials:');
      console.log('Username:', teacherData.username);
      console.log('Password:', teacherData.password);
    } else {
      console.log('ERROR: Failed to verify teacher account creation');
    }
    
  } catch (error) {
    console.error('Error creating teacher account:', error);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
}

createTeacherAccount(); 