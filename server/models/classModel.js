import mongoose from 'mongoose';

const classSchema = mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
    },
    section: {
      type: String,
    },
    academicYear: {
      type: String,
      required: true,
    },
    classTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    subjects: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject'
    }],
    strength: {
      type: Number,
      default: 0,
    },
    maxStrength: {
      type: Number,
      required: true,
    },
    roomNumber: {
      type: String,
    },
    timetable: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Class = mongoose.model('Class', classSchema);

export default Class; 