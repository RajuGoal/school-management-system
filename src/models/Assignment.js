import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const SubmissionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  submissionDate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['pending', 'submitted', 'late', 'graded'],
    default: 'pending',
  },
  attachments: [String],
  marks: Number,
  feedback: String,
});

const AssignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Please add a class'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Please add a subject'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: [true, 'Please add a teacher'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Please add a due date'],
    },
    maxMarks: {
      type: Number,
      required: [true, 'Please add maximum marks'],
      default: 100,
    },
    attachments: [String],
    submissions: [SubmissionSchema],
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Assignment', AssignmentSchema); 