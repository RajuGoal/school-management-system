import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Define Subject Schema
const SubjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Subject name is required'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Subject code is required'],
    trim: true,
    unique: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher'
  },
  teacherName: {
    type: String
  },
  credits: {
    type: Number,
    default: 3,
    min: 1,
    max: 6
  },
  description: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Export Subject model
export default mongoose.model('Subject', SubjectSchema); 