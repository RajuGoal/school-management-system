// Verify teacher account in database
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Teacher from './src/models/Teacher.js';

dotenv.config();

// Match the MongoDB URI used in server.js
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/school-management-system';

async function verifyTeacherAccount() {
  try {
    console.log('Connecting to MongoDB...');
    console.log('MongoDB URI:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected successfully');
    
    console.log('Checking for teacher account with username "teacher"...');
    const teacher = await Teacher.findOne({ username: 'teacher' });
    
    if (teacher) {
      console.log('SUCCESS: Teacher account found!');
      console.log('Teacher details:');
      console.log({
        name: teacher.name,
        email: teacher.email,
        username: teacher.username,
        employeeId: teacher.employeeId,
        hasPassword: !!teacher.password, // Won't show actual password, just if it exists
      });
    } else {
      console.log('ERROR: Teacher account not found with username "teacher"');
      
      // Check for any teacher accounts
      const anyTeachers = await Teacher.find({}).limit(5);
      
      if (anyTeachers.length > 0) {
        console.log(`Found ${anyTeachers.length} other teacher accounts:`);
        anyTeachers.forEach((t, i) => {
          console.log(`Teacher ${i + 1}:`, {
            name: t.name,
            email: t.email,
            username: t.username,
            employeeId: t.employeeId,
          });
        });
      } else {
        console.log('No teacher accounts found in the database at all');
      }
    }
  } catch (error) {
    console.error('Error verifying teacher account:', error);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
}

verifyTeacherAccount(); 