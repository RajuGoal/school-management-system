import mongoose, { Schema, Document } from 'mongoose';

// Define interface for Subject
interface ISubject {
  name: string;
  grade: string;
  teacher: string;
}

// Define interface for Attendance
interface IAttendance {
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

// Define interface for Fee
interface IFee {
  type: string;
  amount: number;
  status: 'Paid' | 'Unpaid';
  date?: string;
  dueDate?: string;
}

// Define interface for Student document
export interface IStudent extends Document {
  name: string;
  rollNumber: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  joinDate: string;
  grade: string;
  address: string;
  email: string;
  phone: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  bloodGroup: string;
  medicalConditions?: string;
  emergencyContact: string;
  subjects: ISubject[];
  attendance: IAttendance;
  fees: IFee[];
  createdAt: Date;
  updatedAt: Date;
}

// Create Schema
const StudentSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    rollNumber: { type: String, required: true, unique: true },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    dateOfBirth: { type: String, required: true },
    joinDate: { type: String, required: true },
    grade: { type: String, required: true },
    address: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    parentName: { type: String, required: true },
    parentPhone: { type: String, required: true },
    parentEmail: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    medicalConditions: { type: String },
    emergencyContact: { type: String, required: true },
    subjects: [
      {
        name: { type: String, required: true },
        grade: { type: String },
        teacher: { type: String, required: true }
      }
    ],
    attendance: {
      present: { type: Number, default: 0 },
      absent: { type: Number, default: 0 },
      late: { type: Number, default: 0 },
      percentage: { type: Number, default: 100 }
    },
    fees: [
      {
        type: { type: String, required: true },
        amount: { type: Number, required: true },
        status: { type: String, required: true, enum: ['Paid', 'Unpaid'] },
        date: { type: String },
        dueDate: { type: String }
      }
    ]
  },
  { timestamps: true }
);

// Create and export Student model
export default mongoose.models.Student || mongoose.model<IStudent>('Student', StudentSchema); 