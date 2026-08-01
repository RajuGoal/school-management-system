import mongoose from 'mongoose';

const { Schema } = mongoose;

const ClassSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    grade: {
      type: Number,
      required: true,
    },
    section: {
      type: String,
      required: true,
    },
    classTeacher: {
      type: String,
      required: true,
    },
    maxStudents: {
      type: Number,
      required: true,
    },
    currentStudents: {
      type: Number,
      default: 0,
    },
    schedule: [
      {
        day: {
          type: String,
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          required: true,
        },
        startTime: {
          type: String,
          required: true,
        },
        endTime: {
          type: String,
          required: true,
        }
      },
    ],
    room: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// Create Class model or use existing one if already defined
const Class = mongoose.models.Class || mongoose.model('Class', ClassSchema);

export default Class; 