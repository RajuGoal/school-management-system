import mongoose from 'mongoose';

const gradeSchema = mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    term: {
      type: String,
      required: true,
      enum: ['Term 1', 'Term 2', 'Term 3', 'Final'],
    },
    academicYear: {
      type: String,
      required: true,
    },
    examType: {
      type: String,
      required: true,
      enum: ['Quiz', 'Test', 'Assignment', 'Project', 'Mid Term', 'Final Exam'],
    },
    marksObtained: {
      type: Number,
      required: true,
    },
    maxMarks: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
    },
    grade: {
      type: String,
    },
    remarks: {
      type: String,
    },
    examDate: {
      type: Date,
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate percentage before saving
gradeSchema.pre('save', function(next) {
  if (this.marksObtained && this.maxMarks) {
    this.percentage = (this.marksObtained / this.maxMarks) * 100;
    
    // Calculate grade based on percentage
    if (this.percentage >= 90) {
      this.grade = 'A+';
    } else if (this.percentage >= 80) {
      this.grade = 'A';
    } else if (this.percentage >= 70) {
      this.grade = 'B+';
    } else if (this.percentage >= 60) {
      this.grade = 'B';
    } else if (this.percentage >= 50) {
      this.grade = 'C';
    } else if (this.percentage >= 40) {
      this.grade = 'D';
    } else {
      this.grade = 'F';
    }
  }
  next();
});

const Grade = mongoose.model('Grade', gradeSchema);

export default Grade; 