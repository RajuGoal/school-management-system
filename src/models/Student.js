import mongoose from 'mongoose';

const { Schema } = mongoose;

const StudentSchema = new Schema(
  {
    name: { 
      type: String, 
      required: true 
    },
    rollNumber: { 
      type: String, 
      required: true, 
      unique: true 
    },
    gender: { 
      type: String, 
      required: true, 
      enum: ['Male', 'Female', 'Other'] 
    },
    dateOfBirth: { 
      type: String, 
      required: true 
    },
    joinDate: { 
      type: String, 
      required: true 
    },
    grade: { 
      type: String, 
      required: true 
    },
    address: { 
      type: String, 
      required: true 
    },
    email: { 
      type: String, 
      required: true, 
      unique: true 
    },
    phone: { 
      type: String, 
      required: true 
    },
    parentName: { 
      type: String, 
      required: true 
    },
    parentPhone: { 
      type: String, 
      required: true 
    },
    parentEmail: { 
      type: String, 
      required: true 
    },
    bloodGroup: { 
      type: String, 
      required: true 
    },
    medicalConditions: { 
      type: String 
    },
    emergencyContact: { 
      type: String, 
      required: true 
    },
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

// Create Student model or use existing one if already defined
const Student = mongoose.models.Student || mongoose.model('Student', StudentSchema);

export default Student; 