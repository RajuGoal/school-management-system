import mongoose from 'mongoose';

const studentSchema = mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      required: true,
      enum: ['Male', 'Female', 'Other'],
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    nationality: {
      type: String,
      required: true,
    },
    bloodGroup: {
      type: String,
    },
    photo: {
      type: String,
    },
    address: {
      permanent: {
        type: String,
        required: true,
      },
      current: {
        type: String,
      },
    },
    contactNumber: {
      type: String,
    },
    email: {
      type: String,
    },
    parentInfo: {
      father: {
        name: {
          type: String,
          required: true,
        },
        occupation: {
          type: String,
        },
        contactNumber: {
          type: String,
          required: true,
        },
        email: {
          type: String,
        },
      },
      mother: {
        name: {
          type: String,
          required: true,
        },
        occupation: {
          type: String,
        },
        contactNumber: {
          type: String,
          required: true,
        },
        email: {
          type: String,
        },
      },
      guardian: {
        name: {
          type: String,
        },
        relation: {
          type: String,
        },
        contactNumber: {
          type: String,
        },
        email: {
          type: String,
        },
      },
    },
    academicInfo: {
      admissionNumber: {
        type: String,
        required: true,
        unique: true,
      },
      rollNumber: {
        type: String,
        required: true,
      },
      class: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        required: true,
      },
      section: {
        type: String,
      },
      academicYear: {
        type: String,
        required: true,
      },
      admissionDate: {
        type: Date,
        required: true,
      },
      previousSchool: {
        type: String,
      },
    },
    subjects: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
    }],
    curriculum: {
      type: String,
    },
    documents: {
      birthCertificate: {
        type: String,
      },
      transferCertificate: {
        type: String,
      },
      idProof: {
        type: String,
      },
      medicalRecords: {
        type: String,
      },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model('Student', studentSchema);

export default Student; 