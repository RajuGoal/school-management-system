import * as yup from 'yup';

// Simplified teacher validation schema that matches our database model
export const simplifiedTeacherSchema = yup.object({
  name: yup.string().required('Full name is required'),
  email: yup.string().email('Invalid email format').required('Email is required'),
  username: yup.string().required('Username is required').min(3, 'Username must be at least 3 characters'),
  password: yup.string().required('Password is required').min(6, 'Password must be at least 6 characters'),
  phone: yup.string().required('Contact number is required'),
  address: yup.string().required('Address is required'),
  gender: yup.string().oneOf(['Male', 'Female', 'Other'], 'Please select a valid gender').required('Gender is required'),
  dateOfBirth: yup.string().required('Date of birth is required'),
  joinDate: yup.string().required('Joining date is required'),
  qualification: yup.string().required('Qualification is required'),
  experience: yup.number().min(0, 'Experience cannot be negative').default(0).required('Experience is required'),
  salary: yup.number().min(0, 'Salary cannot be negative').default(0).required('Salary is required'),
  subject: yup.string().required('Subject is required'),
  employeeId: yup.string().required('Employee ID is required'),
});

export default simplifiedTeacherSchema; 