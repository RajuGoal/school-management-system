import mongoose, { Schema, Document } from 'mongoose';

export interface IAssignment extends Document {
  title: string;
  description: string;
  class: mongoose.Types.ObjectId;
  subject: mongoose.Types.ObjectId;
  teacher: mongoose.Types.ObjectId;
  dueDate: Date;
  maxMarks: number;
  attachments?: string[];
  submissions: Array<{
    student: mongoose.Types.ObjectId;
    submissionDate: Date;
    status: 'pending' | 'submitted' | 'late' | 'graded';
    attachments?: string[];
    marks?: number;
    feedback?: string;
  }>;
  status: 'active' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema: Schema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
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
    dueDate: {
      type: Date,
      required: true,
    },
    maxMarks: {
      type: Number,
      required: true,
    },
    attachments: [String],
    submissions: [
      {
        student: {
          type: Schema.Types.ObjectId,
          ref: 'Student',
          required: true,
        },
        submissionDate: {
          type: Date,
          required: true,
        },
        status: {
          type: String,
          enum: ['pending', 'submitted', 'late', 'graded'],
          default: 'pending',
        },
        attachments: [String],
        marks: Number,
        feedback: String,
      },
    ],
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Assignment || mongoose.model<IAssignment>('Assignment', AssignmentSchema); 