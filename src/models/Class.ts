import mongoose, { Schema, Document } from 'mongoose';
import { ITeacher } from './Teacher';

export interface IClass extends Document {
  name: string;
  grade: string;
  section: string;
  academicYear: string;
  classTeacher: ITeacher['_id'];
  subjects: Array<{
    subject: mongoose.Types.ObjectId;
    teacher: ITeacher['_id'];
  }>;
  students: mongoose.Types.ObjectId[];
  schedule: Array<{
    day: string;
    periods: Array<{
      subject: mongoose.Types.ObjectId;
      startTime: string;
      endTime: string;
      teacher: ITeacher['_id'];
    }>;
  }>;
  room: string;
  createdAt: Date;
  updatedAt: Date;
}

const ClassSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    grade: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    academicYear: {
      type: String,
      required: true,
    },
    classTeacher: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    subjects: [
      {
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
      },
    ],
    students: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    schedule: [
      {
        day: {
          type: String,
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          required: true,
        },
        periods: [
          {
            subject: {
              type: Schema.Types.ObjectId,
              ref: 'Subject',
              required: true,
            },
            startTime: {
              type: String,
              required: true,
            },
            endTime: {
              type: String,
              required: true,
            },
            teacher: {
              type: Schema.Types.ObjectId,
              ref: 'Teacher',
              required: true,
            },
          },
        ],
      },
    ],
    room: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Class || mongoose.model<IClass>('Class', ClassSchema); 