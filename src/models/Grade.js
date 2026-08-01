import mongoose from 'mongoose';

const GradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  examType: {
    type: String,
    enum: ['quiz', 'mid_term', 'final', 'assignment', 'project', 'other'],
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  letterGrade: {
    type: String
  },
  remarks: {
    type: String
  },
  term: {
    type: String,
    enum: ['Fall', 'Spring', 'Summer'],
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  gradedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  gradedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate letter grade before saving
GradeSchema.pre('save', function(next) {
  if (this.score >= 90) {
    this.letterGrade = 'A';
  } else if (this.score >= 80) {
    this.letterGrade = 'B';
  } else if (this.score >= 70) {
    this.letterGrade = 'C';
  } else if (this.score >= 60) {
    this.letterGrade = 'D';
  } else {
    this.letterGrade = 'F';
  }
  next();
});

// Create a compound index to prevent duplicate grades
GradeSchema.index({ student: 1, subject: 1, examType: 1, term: 1, academicYear: 1 }, { unique: true });

const Grade = mongoose.model('Grade', GradeSchema);

export default Grade; 