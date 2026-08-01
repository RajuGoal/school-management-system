import mongoose, { Schema, Document } from 'mongoose';

export interface IGrade extends Document {
  student: mongoose.Types.ObjectId;
  class: mongoose.Types.ObjectId;
  subject: mongoose.Types.ObjectId;
  teacher: mongoose.Types.ObjectId;
  academicYear: string;
  term: string;
  assessmentType: 'quiz' | 'test' | 'assignment' | 'project' | 'exam' | 'midterm' | 'final';
  assessmentName: string;
  maxMarks: number;
  marksObtained: number;
  percentage: number;
  grade: string;
  remarks?: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const GradeSchema: Schema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    class: {
      type: Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    teacher: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    academicYear: {
      type: String,
      required: true,
    },
    term: {
      type: String,
      required: true,
    },
    assessmentType: {
      type: String,
      enum: ['quiz', 'test', 'assignment', 'project', 'exam', 'midterm', 'final'],
      required: true,
    },
    assessmentName: {
      type: String,
      required: true,
    },
    maxMarks: {
      type: Number,
      required: true,
    },
    marksObtained: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
    },
    grade: {
      type: String,
      required: true,
    },
    remarks: {
      type: String,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// Create a compound index to ensure unique grades per assessment per student
GradeSchema.index(
  { student: 1, subject: 1, assessmentType: 1, assessmentName: 1, term: 1, academicYear: 1 },
  { unique: true }
);

export default mongoose.models.Grade || mongoose.model<IGrade>('Grade', GradeSchema); 