import mongoose from 'mongoose';

const MaterialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    type: {
      type: String,
      enum: ['document', 'pdf', 'presentation', 'video', 'other'],
      required: [true, 'Please specify the material type'],
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Please add a class'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Please add a subject'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: [true, 'Please add a teacher'],
    },
    fileUrl: {
      type: String,
      required: [true, 'Please add a file URL'],
    },
    fileSize: {
      type: Number,
      required: [true, 'Please add the file size'],
    },
    fileName: {
      type: String,
      required: [true, 'Please add the file name'],
    },
    downloads: {
      type: Number,
      default: 0,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    shareableLink: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Material', MaterialSchema); 