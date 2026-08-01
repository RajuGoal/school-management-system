import * as yup from 'yup';

// Teacher form validation schema
export const teacherSchema = yup.object({
  fullName: yup.string().required('Full name is required'),
  gender: yup.string().oneOf(['Male', 'Female', 'Other'], 'Please select a valid gender').required('Gender is required'),
  dateOfBirth: yup.mixed().required('Date of birth is required'),
  contactNumber: yup.string().required('Contact number is required'),
  email: yup.string().email('Invalid email format').required('Email is required'),
  address: yup.string().required('Address is required'),
  nationality: yup.string().required('Nationality is required'),
  emergencyContact: yup.string().required('Emergency contact is required'),
  qualification: yup.string().required('Qualification is required'),
  specialization: yup.string().required('Specialization is required'),
  certifications: yup.array().of(yup.string()),
  languages: yup.array().of(yup.string()),
  professionalMemberships: yup.array().of(yup.string()),
  employeeId: yup.string().required('Employee ID is required'),
  designation: yup.string().required('Designation is required'),
  department: yup.string().required('Department is required'),
  joiningDate: yup.mixed().required('Joining date is required'),
});

// Class form validation schema
export const classSchema = yup.object({
  className: yup.string().required('Class name is required'),
  section: yup.string(),
  academicYear: yup.string().required('Academic year is required'),
  classTeacher: yup.string().required('Class teacher is required'),
  subjects: yup.array().of(yup.string()).min(1, 'At least one subject is required'),
  strength: yup.number().positive('Strength must be a positive number').required('Class strength is required'),
  roomNumber: yup.string(),
  timetable: yup.string(),
});

// Student form validation schema
export const studentSchema = yup.object({
  fullName: yup.string().required('Full name is required'),
  gender: yup.string().oneOf(['Male', 'Female', 'Other'], 'Please select a valid gender').required('Gender is required'),
  dateOfBirth: yup.mixed().required('Date of birth is required'),
  nationality: yup.string().required('Nationality is required'),
  bloodGroup: yup.string(),
  address: yup.object({
    permanent: yup.string().required('Permanent address is required'),
    current: yup.string(),
  }),
  contactNumber: yup.string(),
  email: yup.string().email('Invalid email format'),
  parentInfo: yup.object({
    father: yup.object({
      name: yup.string().required('Father\'s name is required'),
      occupation: yup.string(),
      contactNumber: yup.string().required('Father\'s contact number is required'),
      email: yup.string().email('Invalid email format'),
    }),
    mother: yup.object({
      name: yup.string().required('Mother\'s name is required'),
      occupation: yup.string(),
      contactNumber: yup.string().required('Mother\'s contact number is required'),
      email: yup.string().email('Invalid email format'),
    }),
    guardian: yup.object({
      name: yup.string(),
      relation: yup.string(),
      contactNumber: yup.string(),
      email: yup.string().email('Invalid email format'),
    }),
  }),
  academicInfo: yup.object({
    admissionNumber: yup.string().required('Admission number is required'),
    rollNumber: yup.string().required('Roll number is required'),
    class: yup.string().required('Class is required'),
    section: yup.string(),
    academicYear: yup.string().required('Academic year is required'),
    admissionDate: yup.mixed().required('Admission date is required'),
    previousSchool: yup.string(),
  }),
  subjects: yup.array().of(yup.string()),
  curriculum: yup.string(),
});

// Attendance form validation schema
export const attendanceSchema = yup.object({
  student: yup.string().required('Student is required'),
  class: yup.string().required('Class is required'),
  date: yup.mixed().required('Date is required'),
  status: yup.string().oneOf(['present', 'absent', 'late', 'leave'], 'Invalid status').required('Status is required'),
  period: yup.number().positive('Period must be a positive number'),
  remarks: yup.string(),
});

// Login form validation schema
export const loginSchema = yup.object({
  email: yup.string().when('username', {
    is: (username: string) => !username || username.length === 0,
    then: (schema) => schema.email('Invalid email format').required('Email is required'),
    otherwise: (schema) => schema.optional(),
  }),
  username: yup.string().optional(),
  password: yup.string().required('Password is required'),
}); 