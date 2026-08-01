import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './User';

export interface ITeacher extends Document {
  user: IUser['_id'];
  teacherId: string;
  qualification: string;
  experience: number;
  specialization: string;
  department: string;
  dateOfJoining: Date;
  contactNumber: string;
  address: string;
  classes: Array<{
    className: string;
    subject: string;
    schedule: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const TeacherSchema: Schema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    teacherId: {
      type: String,
      required: true,
      unique: true,
    },
    qualification: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      required: true,
    },
    specialization: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    dateOfJoining: {
      type: Date,
      required: true,
    },
    contactNumber: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    classes: [
      {
        className: {
          type: String,
          required: true,
        },
        subject: {
          type: String,
          required: true,
        },
        schedule: {
          type: String,
          required: true,
        },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Teacher || mongoose.model<ITeacher>('Teacher', TeacherSchema); 