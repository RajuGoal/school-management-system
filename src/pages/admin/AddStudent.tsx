// @ts-ignore
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Save as SaveIcon,
  Person as PersonIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useFormik } from 'formik';
import * as yup from 'yup';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import { format } from 'date-fns';

// Validation schemas for each step
const personalInfoSchema = yup.object({
  fullName: yup.string().required('Full name is required'),
  gender: yup.string().required('Gender is required'),
  dateOfBirth: yup.date().nullable().required('Date of birth is required'),
  nationality: yup.string().required('Nationality is required'),
  bloodGroup: yup.string().nullable(),
  // Photo will be handled separately
});

const contactAddressSchema = yup.object({
  address: yup.object({
    permanent: yup.string().required('Permanent address is required'),
    current: yup.string().nullable(),
  }),
  contactNumber: yup.string().nullable(),
  email: yup.string().email('Enter a valid email').nullable(),
});

const parentGuardianSchema = yup.object({
  parentInfo: yup.object({
    father: yup.object({
      name: yup.string().required('Father\'s name is required'),
      occupation: yup.string().nullable(),
      contactNumber: yup.string().required('Father\'s contact number is required'),
      email: yup.string().email('Enter a valid email').nullable(),
    }),
    mother: yup.object({
      name: yup.string().required('Mother\'s name is required'),
      occupation: yup.string().nullable(),
      contactNumber: yup.string().required('Mother\'s contact number is required'),
      email: yup.string().email('Enter a valid email').nullable(),
    }),
    guardian: yup.object({
      name: yup.string().nullable(),
      relation: yup.string().nullable(),
      contactNumber: yup.string().nullable(),
      email: yup.string().email('Enter a valid email').nullable(),
    }),
  }),
});

const academicDetailsSchema = yup.object({
  academicInfo: yup.object({
    admissionNumber: yup.string().required('Admission number is required'),
    rollNumber: yup.string().required('Roll number is required'),
    class: yup.string().required('Class is required'),
    section: yup.string().nullable(),
    academicYear: yup.string().required('Academic year is required'),
    admissionDate: yup.date().nullable().required('Date of admission is required'),
    previousSchool: yup.string().nullable(),
  }),
});

const courseSubjectsSchema = yup.object({
  subjects: yup.array().nullable(),
  curriculum: yup.string().nullable(),
});

// Steps labels
const steps = [
  'Personal Information',
  'Contact & Address',
  'Parent/Guardian Details',
  'Academic Details',
  'Course & Subjects',
  'Documents Upload'
];

// Mock data for dropdowns
const nationalityOptions = [
  'Indian', 'American', 'British', 'Australian', 'Canadian', 'Chinese', 'Japanese', 
  'German', 'French', 'Italian', 'Spanish', 'Russian', 'Brazilian', 'South African'
];

const bloodGroupOptions = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const classOptions = [
  { id: 1, name: 'Class 1' },
  { id: 2, name: 'Class 2' },
  { id: 3, name: 'Class 3' },
  { id: 4, name: 'Class 4' },
  { id: 5, name: 'Class 5' },
  { id: 6, name: 'Class 6' },
  { id: 7, name: 'Class 7' },
  { id: 8, name: 'Class 8' },
  { id: 9, name: 'Class 9' },
  { id: 10, name: 'Class 10' },
  { id: 11, name: 'Class 11' },
  { id: 12, name: 'Class 12' },
];

const sectionOptions = ['A', 'B', 'C', 'D', 'E'];

const academicYearOptions = ['2023-2024', '2024-2025', '2025-2026'];

const subjectOptions = [
  { id: 1, name: 'Mathematics' },
  { id: 2, name: 'Science' },
  { id: 3, name: 'English' },
  { id: 4, name: 'Social Studies' },
  { id: 5, name: 'Hindi' },
  { id: 6, name: 'Computer Science' },
  { id: 7, name: 'Physical Education' },
  { id: 8, name: 'Art & Craft' },
  { id: 9, name: 'Music' },
  { id: 10, name: 'Environmental Studies' },
];

const curriculumOptions = ['CBSE', 'ICSE', 'State Board', 'IB', 'IGCSE'];

const AddStudent: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [documents, setDocuments] = useState<{
    birthCertificate?: File | null;
    transferCertificate?: File | null;
    idProof?: File | null;
    medicalRecords?: File | null;
  }>({});

  // Form initial values
  const initialValues = {
    fullName: '',
    gender: '',
    dateOfBirth: null,
    nationality: '',
    bloodGroup: '',
    address: {
      permanent: '',
      current: '',
    },
    contactNumber: '',
    email: '',
    parentInfo: {
      father: {
        name: '',
        occupation: '',
        contactNumber: '',
        email: '',
      },
      mother: {
        name: '',
        occupation: '',
        contactNumber: '',
        email: '',
      },
      guardian: {
        name: '',
        relation: '',
        contactNumber: '',
        email: '',
      },
    },
    academicInfo: {
      admissionNumber: '',
      rollNumber: '',
      class: '',
      section: '',
      academicYear: '',
      admissionDate: null,
      previousSchool: '',
    },
    subjects: [],
    curriculum: '',
    documents: {
      birthCertificate: null,
      transferCertificate: null,
      idProof: null,
      medicalRecords: null,
    },
  };

  // Function to get validation schema based on current step
  const getValidationSchema = (step: number) => {
    switch (step) {
      case 0:
        return personalInfoSchema;
      case 1:
        return contactAddressSchema;
      case 2:
        return parentGuardianSchema;
      case 3:
        return academicDetailsSchema;
      case 4:
        return courseSubjectsSchema;
      case 5:
        // Documents upload step doesn't require validation
        return yup.object({});
      default:
        return yup.object({});
    }
  };

  // Formik setup
  const formik = useFormik({
    initialValues,
    validationSchema: getValidationSchema(activeStep),
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setError(null);
        
        // Format dates to ISO strings if they exist
        const formattedDateOfBirth = values.dateOfBirth 
          ? format(new Date(values.dateOfBirth), 'yyyy-MM-dd')
          : '';
        
        const formattedAdmissionDate = values.academicInfo.admissionDate 
          ? format(new Date(values.academicInfo.admissionDate), 'yyyy-MM-dd')
          : '';
        
        // Transform form data to match the backend expected structure
        // This is different from the Student type in the frontend!
        const studentData = {
          name: values.fullName,
          rollNumber: values.academicInfo.rollNumber,
          gender: values.gender,
          dateOfBirth: formattedDateOfBirth,
          joinDate: formattedAdmissionDate,
          grade: values.academicInfo.class.toString(),
          address: values.address.permanent,
          email: values.email || '',
          phone: values.contactNumber || '',
          parentName: values.parentInfo.father.name,
          parentPhone: values.parentInfo.father.contactNumber,
          parentEmail: values.parentInfo.father.email || '',
          bloodGroup: values.bloodGroup || '',
          emergencyContact: values.parentInfo.mother.contactNumber || values.parentInfo.father.contactNumber,
        };
        
        console.log('Student data to be submitted:', studentData);
        
        // Call API to create student
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/students`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(studentData)
        });
        
        const data = await response.json();
        
        if (!data.success) {
          throw new Error(data.error || data.message || 'Failed to create student');
        }
        
        setLoading(false);
        // Navigate back to students list
        navigate('/admin/students');
      } catch (err) {
        setLoading(false);
        setError(err instanceof Error ? err.message : 'An error occurred while adding the student');
      }
    },
  });

  // Handle step navigation
  const handleNext = async () => {
    const schema = getValidationSchema(activeStep);
    try {
      // Validate only the current step's fields
      await schema.validate(formik.values, { abortEarly: false });
      
      // If validation passes, move to next step or submit
      if (activeStep < steps.length - 1) {
        setActiveStep((prevStep: number) => prevStep + 1);
      } else {
        // On last step, submit the form
        formik.submitForm();
      }
    } catch (err) {
      // If validation fails, mark all fields as touched to show errors
      Object.keys(schema.fields).forEach(field => {
        formik.setFieldTouched(field, true, false);
      });
      
      // Run full validation to show all error messages
      formik.validateForm();
      
      // Set error message for user feedback
      if (err instanceof Error) {
        setError(`Please fix the validation errors before proceeding to the next step: ${err.message}`);
      } else {
        setError('Please complete all required fields before proceeding to the next step.');
      }
      
      // Clear error after 5 seconds
      setTimeout(() => {
        setError(null);
      }, 5000);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep: number) => prevStep - 1);
  };

  // Handle file uploads
  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentChange = (type: 'birthCertificate' | 'transferCertificate' | 'idProof' | 'medicalRecords') => 
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files[0]) {
        const file = event.target.files[0];
        setDocuments((prev: Record<string, File | null>) => ({
          ...prev,
          [type]: file,
        }));
      }
    };

  // Form step components
  const renderPersonalInfoForm = () => {
    return (
      <Box>
        <Typography variant="subtitle1" gutterBottom>
          Fields marked with <Box component="span" sx={{ color: 'error.main' }}>*</Box> are required
        </Typography>
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            {photoPreview ? (
              <Avatar
                src={photoPreview}
                sx={{ width: 120, height: 120, mb: 2 }}
              />
            ) : (
              <Avatar 
                sx={{ 
                  width: 120, 
                  height: 120, 
                  bgcolor: theme.palette.primary.light, 
                  mb: 2 
                }}
              >
                <PersonIcon sx={{ fontSize: 60 }} />
              </Avatar>
            )}
          </Box>
          
          <Button
            component="label"
            variant="outlined"
            startIcon={<UploadIcon />}
            sx={{ mx: 'auto', maxWidth: 250 }}
          >
            Upload Photo
            <Box
              component="input"
              type="file"
              accept="image/*"
              hidden
              sx={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
          </Button>
          
          <TextField
            fullWidth
            id="fullName"
            name="fullName"
            label={<>Full Name <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
            placeholder="Enter student's full name"
            value={formik.values.fullName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.fullName && Boolean(formik.errors.fullName)}
            helperText={formik.touched.fullName && formik.errors.fullName}
          />
          
          <FormControl 
            fullWidth
            error={formik.touched.gender && Boolean(formik.errors.gender)}
          >
            <InputLabel id="gender-label">Gender <Box component="span" sx={{ color: 'error.main' }}>*</Box></InputLabel>
            <Select
              labelId="gender-label"
              id="gender"
              name="gender"
              value={formik.values.gender}
              onChange={formik.handleChange}
              label="Gender *"
              placeholder="Select gender"
            >
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </Select>
            <FormHelperText>
              {formik.touched.gender && formik.errors.gender ? formik.errors.gender : "Select the student's gender"}
            </FormHelperText>
          </FormControl>
          
          <DatePicker
            label={<>Date of Birth <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
            value={formik.values.dateOfBirth}
            onChange={(value: Date | null) => formik.setFieldValue('dateOfBirth', value)}
            slotProps={{
              textField: {
                fullWidth: true,
                placeholder: "YYYY-MM-DD",
                error: formik.touched.dateOfBirth && Boolean(formik.errors.dateOfBirth),
                helperText: formik.touched.dateOfBirth && formik.errors.dateOfBirth 
                  ? formik.errors.dateOfBirth as string 
                  : "Enter student's date of birth",
              },
            }}
          />
          
          <FormControl 
            fullWidth
            error={formik.touched.nationality && Boolean(formik.errors.nationality)}
          >
            <InputLabel id="nationality-label">Nationality <Box component="span" sx={{ color: 'error.main' }}>*</Box></InputLabel>
            <Select
              labelId="nationality-label"
              id="nationality"
              name="nationality"
              value={formik.values.nationality}
              onChange={formik.handleChange}
              label="Nationality *"
            >
              {nationalityOptions.map((nationality) => (
                <MenuItem key={nationality} value={nationality}>
                  {nationality}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              {formik.touched.nationality && formik.errors.nationality 
                ? formik.errors.nationality 
                : "Select student's nationality"}
            </FormHelperText>
          </FormControl>
          
          <FormControl 
            fullWidth
            error={formik.touched.bloodGroup && Boolean(formik.errors.bloodGroup)}
          >
            <InputLabel id="blood-group-label">Blood Group</InputLabel>
            <Select
              labelId="blood-group-label"
              id="bloodGroup"
              name="bloodGroup"
              value={formik.values.bloodGroup}
              onChange={formik.handleChange}
              label="Blood Group"
            >
              {bloodGroupOptions.map((group) => (
                <MenuItem key={group} value={group}>
                  {group}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              {formik.touched.bloodGroup && formik.errors.bloodGroup 
                ? formik.errors.bloodGroup 
                : "Optional - Select student's blood group if known"}
            </FormHelperText>
          </FormControl>
        </Stack>
      </Box>
    );
  };

  const renderContactAddressForm = () => {
    return (
      <Box>
        <Typography variant="subtitle1" gutterBottom>
          Fields marked with <Box component="span" sx={{ color: 'error.main' }}>*</Box> are required
        </Typography>
        <Stack spacing={3}>
          <TextField
            fullWidth
            id="address.permanent"
            name="address.permanent"
            label={<>Permanent Address <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
            placeholder="Enter full permanent address"
            multiline
            rows={3}
            value={formik.values.address.permanent}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.address?.permanent && 
              Boolean(formik.errors.address?.permanent)
            }
            helperText={
              (formik.touched.address?.permanent && formik.errors.address?.permanent) 
                ? formik.errors.address?.permanent 
                : "Enter the student's permanent address"
            }
          />
          
          <TextField
            fullWidth
            id="address.current"
            name="address.current"
            label="Current Address"
            placeholder="Enter current address (if different from permanent)"
            multiline
            rows={3}
            value={formik.values.address.current}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.address?.current && 
              Boolean(formik.errors.address?.current)
            }
            helperText={
              (formik.touched.address?.current && formik.errors.address?.current) 
                ? formik.errors.address?.current 
                : "Optional - Enter current address if different from permanent address"
            }
          />
          
          <TextField
            fullWidth
            id="contactNumber"
            name="contactNumber"
            label="Phone Number"
            placeholder="Enter student's contact number"
            value={formik.values.contactNumber}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.contactNumber && Boolean(formik.errors.contactNumber)}
            helperText={
              (formik.touched.contactNumber && formik.errors.contactNumber) 
                ? formik.errors.contactNumber 
                : "Optional - Enter student's contact number if available"
            }
          />
          
          <TextField
            fullWidth
            id="email"
            name="email"
            label="Email Address"
            placeholder="Enter student's email address"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={
              (formik.touched.email && formik.errors.email) 
                ? formik.errors.email 
                : "Optional - Enter student's email address if available"
            }
          />
        </Stack>
      </Box>
    );
  };

  const renderParentGuardianForm = () => {
    return (
      <Box>
        <Typography variant="subtitle1" gutterBottom>
          Fields marked with <Box component="span" sx={{ color: 'error.main' }}>*</Box> are required
        </Typography>
        <Stack spacing={4}>
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>
              Father's Details
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.father.name"
                  name="parentInfo.father.name"
                  label={<>Father's Name <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
                  placeholder="Enter father's full name"
                  value={formik.values.parentInfo.father.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.father?.name && 
                    Boolean(formik.errors.parentInfo?.father?.name)
                  }
                  helperText={
                    formik.touched.parentInfo?.father?.name && 
                    formik.errors.parentInfo?.father?.name
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.father.occupation"
                  name="parentInfo.father.occupation"
                  label="Occupation"
                  placeholder="Enter father's occupation"
                  value={formik.values.parentInfo.father.occupation}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.father?.occupation && 
                    Boolean(formik.errors.parentInfo?.father?.occupation)
                  }
                  helperText={
                    (formik.touched.parentInfo?.father?.occupation && formik.errors.parentInfo?.father?.occupation)
                    ? formik.errors.parentInfo?.father?.occupation
                    : "Optional - Enter father's occupation"
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.father.contactNumber"
                  name="parentInfo.father.contactNumber"
                  label={<>Contact Number <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
                  placeholder="Enter father's contact number"
                  value={formik.values.parentInfo.father.contactNumber}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.father?.contactNumber && 
                    Boolean(formik.errors.parentInfo?.father?.contactNumber)
                  }
                  helperText={
                    formik.touched.parentInfo?.father?.contactNumber && 
                    formik.errors.parentInfo?.father?.contactNumber
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.father.email"
                  name="parentInfo.father.email"
                  label="Email Address"
                  placeholder="Enter father's email address"
                  value={formik.values.parentInfo.father.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.father?.email && 
                    Boolean(formik.errors.parentInfo?.father?.email)
                  }
                  helperText={
                    (formik.touched.parentInfo?.father?.email && formik.errors.parentInfo?.father?.email)
                    ? formik.errors.parentInfo?.father?.email
                    : "Optional - Enter father's email address"
                  }
                />
              </Grid>
            </Grid>
          </Box>
          
          <Divider />
          
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>
              Mother's Details
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.mother.name"
                  name="parentInfo.mother.name"
                  label={<>Mother's Name <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
                  placeholder="Enter mother's full name"
                  value={formik.values.parentInfo.mother.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.mother?.name && 
                    Boolean(formik.errors.parentInfo?.mother?.name)
                  }
                  helperText={
                    formik.touched.parentInfo?.mother?.name && 
                    formik.errors.parentInfo?.mother?.name
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.mother.occupation"
                  name="parentInfo.mother.occupation"
                  label="Occupation"
                  placeholder="Enter mother's occupation"
                  value={formik.values.parentInfo.mother.occupation}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.mother?.occupation && 
                    Boolean(formik.errors.parentInfo?.mother?.occupation)
                  }
                  helperText={
                    (formik.touched.parentInfo?.mother?.occupation && formik.errors.parentInfo?.mother?.occupation)
                    ? formik.errors.parentInfo?.mother?.occupation
                    : "Optional - Enter mother's occupation"
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.mother.contactNumber"
                  name="parentInfo.mother.contactNumber"
                  label={<>Contact Number <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
                  placeholder="Enter mother's contact number"
                  value={formik.values.parentInfo.mother.contactNumber}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.mother?.contactNumber && 
                    Boolean(formik.errors.parentInfo?.mother?.contactNumber)
                  }
                  helperText={
                    formik.touched.parentInfo?.mother?.contactNumber && 
                    formik.errors.parentInfo?.mother?.contactNumber
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.mother.email"
                  name="parentInfo.mother.email"
                  label="Email Address"
                  placeholder="Enter mother's email address"
                  value={formik.values.parentInfo.mother.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.mother?.email && 
                    Boolean(formik.errors.parentInfo?.mother?.email)
                  }
                  helperText={
                    (formik.touched.parentInfo?.mother?.email && formik.errors.parentInfo?.mother?.email)
                    ? formik.errors.parentInfo?.mother?.email
                    : "Optional - Enter mother's email address"
                  }
                />
              </Grid>
            </Grid>
          </Box>
          
          <Divider />
          
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>
              Guardian's Details (If different from parents)
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.guardian.name"
                  name="parentInfo.guardian.name"
                  label="Guardian's Name"
                  placeholder="Enter guardian's full name (if applicable)"
                  value={formik.values.parentInfo.guardian.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.guardian?.name && 
                    Boolean(formik.errors.parentInfo?.guardian?.name)
                  }
                  helperText={
                    (formik.touched.parentInfo?.guardian?.name && formik.errors.parentInfo?.guardian?.name)
                    ? formik.errors.parentInfo?.guardian?.name
                    : "Optional - Enter guardian's name if different from parents"
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.guardian.relation"
                  name="parentInfo.guardian.relation"
                  label="Relation"
                  placeholder="E.g., Grandparent, Uncle, Aunt"
                  value={formik.values.parentInfo.guardian.relation}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.guardian?.relation && 
                    Boolean(formik.errors.parentInfo?.guardian?.relation)
                  }
                  helperText={
                    (formik.touched.parentInfo?.guardian?.relation && formik.errors.parentInfo?.guardian?.relation)
                    ? formik.errors.parentInfo?.guardian?.relation
                    : "Optional - Specify relationship to the student"
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.guardian.contactNumber"
                  name="parentInfo.guardian.contactNumber"
                  label="Contact Number"
                  placeholder="Enter guardian's contact number"
                  value={formik.values.parentInfo.guardian.contactNumber}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.guardian?.contactNumber && 
                    Boolean(formik.errors.parentInfo?.guardian?.contactNumber)
                  }
                  helperText={
                    (formik.touched.parentInfo?.guardian?.contactNumber && formik.errors.parentInfo?.guardian?.contactNumber)
                    ? formik.errors.parentInfo?.guardian?.contactNumber
                    : "Optional - Enter guardian's contact number"
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  id="parentInfo.guardian.email"
                  name="parentInfo.guardian.email"
                  label="Email Address"
                  placeholder="Enter guardian's email address"
                  value={formik.values.parentInfo.guardian.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.parentInfo?.guardian?.email && 
                    Boolean(formik.errors.parentInfo?.guardian?.email)
                  }
                  helperText={
                    (formik.touched.parentInfo?.guardian?.email && formik.errors.parentInfo?.guardian?.email)
                    ? formik.errors.parentInfo?.guardian?.email
                    : "Optional - Enter guardian's email address"
                  }
                />
              </Grid>
            </Grid>
          </Box>
        </Stack>
      </Box>
    );
  };

  const renderAcademicDetailsForm = () => {
    return (
      <Box>
        <Typography variant="subtitle1" gutterBottom>
          Fields marked with <Box component="span" sx={{ color: 'error.main' }}>*</Box> are required
        </Typography>
        <Stack spacing={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="academicInfo.admissionNumber"
                name="academicInfo.admissionNumber"
                label={<>Admission Number <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
                placeholder="Enter unique admission number"
                value={formik.values.academicInfo.admissionNumber}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.academicInfo?.admissionNumber && 
                  Boolean(formik.errors.academicInfo?.admissionNumber)
                }
                helperText={
                  formik.touched.academicInfo?.admissionNumber && 
                  formik.errors.academicInfo?.admissionNumber
                }
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="academicInfo.rollNumber"
                name="academicInfo.rollNumber"
                label={<>Roll Number <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
                placeholder="Enter unique roll number"
                value={formik.values.academicInfo.rollNumber}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.academicInfo?.rollNumber && 
                  Boolean(formik.errors.academicInfo?.rollNumber)
                }
                helperText={
                  formik.touched.academicInfo?.rollNumber && 
                  formik.errors.academicInfo?.rollNumber
                }
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl 
                fullWidth
                error={
                  formik.touched.academicInfo?.class && 
                  Boolean(formik.errors.academicInfo?.class)
                }
              >
                <InputLabel id="class-label">Class <Box component="span" sx={{ color: 'error.main' }}>*</Box></InputLabel>
                <Select
                  labelId="class-label"
                  id="academicInfo.class"
                  name="academicInfo.class"
                  value={formik.values.academicInfo.class}
                  onChange={formik.handleChange}
                  label="Class *"
                >
                  {classOptions.map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {formik.touched.academicInfo?.class && formik.errors.academicInfo?.class
                    ? formik.errors.academicInfo?.class
                    : "Select the class for the student"}
                </FormHelperText>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl 
                fullWidth
                error={
                  formik.touched.academicInfo?.section && 
                  Boolean(formik.errors.academicInfo?.section)
                }
              >
                <InputLabel id="section-label">Section</InputLabel>
                <Select
                  labelId="section-label"
                  id="academicInfo.section"
                  name="academicInfo.section"
                  value={formik.values.academicInfo.section}
                  onChange={formik.handleChange}
                  label="Section"
                >
                  {sectionOptions.map((section) => (
                    <MenuItem key={section} value={section}>
                      {section}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {formik.touched.academicInfo?.section && formik.errors.academicInfo?.section
                    ? formik.errors.academicInfo?.section
                    : "Optional - Select section if applicable"}
                </FormHelperText>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl 
                fullWidth
                error={
                  formik.touched.academicInfo?.academicYear && 
                  Boolean(formik.errors.academicInfo?.academicYear)
                }
              >
                <InputLabel id="academic-year-label">Academic Year <Box component="span" sx={{ color: 'error.main' }}>*</Box></InputLabel>
                <Select
                  labelId="academic-year-label"
                  id="academicInfo.academicYear"
                  name="academicInfo.academicYear"
                  value={formik.values.academicInfo.academicYear}
                  onChange={formik.handleChange}
                  label="Academic Year *"
                >
                  {academicYearOptions.map((year) => (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {formik.touched.academicInfo?.academicYear && formik.errors.academicInfo?.academicYear
                    ? formik.errors.academicInfo?.academicYear
                    : "Select the academic year"}
                </FormHelperText>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <DatePicker
                label={<>Date of Admission <Box component="span" sx={{ color: 'error.main' }}>*</Box></>}
                value={formik.values.academicInfo.admissionDate}
                onChange={(value: Date | null) => formik.setFieldValue('academicInfo.admissionDate', value)}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    placeholder: "YYYY-MM-DD",
                    error: 
                      formik.touched.academicInfo?.admissionDate && 
                      Boolean(formik.errors.academicInfo?.admissionDate),
                    helperText: 
                      (formik.touched.academicInfo?.admissionDate && formik.errors.academicInfo?.admissionDate)
                        ? formik.errors.academicInfo?.admissionDate as string
                        : "Enter the date when student was admitted",
                  },
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                id="academicInfo.previousSchool"
                name="academicInfo.previousSchool"
                label="Previous School"
                placeholder="Enter previous school name if applicable"
                value={formik.values.academicInfo.previousSchool}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.academicInfo?.previousSchool && 
                  Boolean(formik.errors.academicInfo?.previousSchool)
                }
                helperText={
                  (formik.touched.academicInfo?.previousSchool && formik.errors.academicInfo?.previousSchool)
                    ? formik.errors.academicInfo?.previousSchool
                    : "Optional - Enter previous school name if the student is transferring"
                }
              />
            </Grid>
          </Grid>
        </Stack>
      </Box>
    );
  };

  const renderCourseSubjectsForm = () => {
    return (
      <Box>
        <Typography variant="subtitle1" gutterBottom>
          All fields on this page are optional
        </Typography>
        <Stack spacing={3}>
          <FormControl 
            fullWidth
            error={formik.touched.subjects && Boolean(formik.errors.subjects)}
          >
            <InputLabel id="subjects-label">Assigned Subjects</InputLabel>
            <Select
              labelId="subjects-label"
              id="subjects"
              name="subjects"
              multiple
              value={formik.values.subjects}
              onChange={formik.handleChange}
              label="Assigned Subjects"
            >
              {subjectOptions.map((subject) => (
                <MenuItem key={subject.id} value={subject.id}>
                  {subject.name}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              {formik.touched.subjects && formik.errors.subjects 
                ? formik.errors.subjects 
                : "Optional - Select the subjects assigned to the student"}
            </FormHelperText>
          </FormControl>
          
          <FormControl 
            fullWidth
            error={formik.touched.curriculum && Boolean(formik.errors.curriculum)}
          >
            <InputLabel id="curriculum-label">Curriculum/Board</InputLabel>
            <Select
              labelId="curriculum-label"
              id="curriculum"
              name="curriculum"
              value={formik.values.curriculum}
              onChange={formik.handleChange}
              label="Curriculum/Board"
            >
              {curriculumOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              {formik.touched.curriculum && formik.errors.curriculum
                ? formik.errors.curriculum
                : "Optional - Select the curriculum or board the student follows"}
            </FormHelperText>
          </FormControl>
        </Stack>
      </Box>
    );
  };

  const renderDocumentsUploadForm = () => {
    return (
      <Box>
        <Typography variant="subtitle1" gutterBottom>
          All document uploads are optional. Supported formats: PDF, JPG, JPEG, PNG
        </Typography>
        <Stack spacing={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>Birth Certificate</Typography>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  fullWidth
                  sx={{ height: '56px' }}
                >
                  {documents.birthCertificate ? "Change File" : "Upload File"}
                  <Box
                    component="input"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    hidden
                    sx={{ display: 'none' }}
                    onChange={handleDocumentChange('birthCertificate')}
                  />
                </Button>
                {documents.birthCertificate ? (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'success.main' }}>
                    File selected: {documents.birthCertificate.name}
                  </Typography>
                ) : (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                    No file selected
                  </Typography>
                )}
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>Transfer Certificate</Typography>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  fullWidth
                  sx={{ height: '56px' }}
                >
                  {documents.transferCertificate ? "Change File" : "Upload File"}
                  <Box
                    component="input"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    hidden
                    sx={{ display: 'none' }}
                    onChange={handleDocumentChange('transferCertificate')}
                  />
                </Button>
                {documents.transferCertificate ? (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'success.main' }}>
                    File selected: {documents.transferCertificate.name}
                  </Typography>
                ) : (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                    No file selected
                  </Typography>
                )}
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>ID Proof</Typography>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  fullWidth
                  sx={{ height: '56px' }}
                >
                  {documents.idProof ? "Change File" : "Upload File"}
                  <Box
                    component="input"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    hidden
                    sx={{ display: 'none' }}
                    onChange={handleDocumentChange('idProof')}
                  />
                </Button>
                {documents.idProof ? (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'success.main' }}>
                    File selected: {documents.idProof.name}
                  </Typography>
                ) : (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                    No file selected
                  </Typography>
                )}
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>Medical Records</Typography>
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  fullWidth
                  sx={{ height: '56px' }}
                >
                  {documents.medicalRecords ? "Change File" : "Upload File"}
                  <Box
                    component="input"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    hidden
                    sx={{ display: 'none' }}
                    onChange={handleDocumentChange('medicalRecords')}
                  />
                </Button>
                {documents.medicalRecords ? (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'success.main' }}>
                    File selected: {documents.medicalRecords.name}
                  </Typography>
                ) : (
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                    No file selected
                  </Typography>
                )}
              </Box>
            </Grid>
          </Grid>
        </Stack>
      </Box>
    );
  };

  // Get current step content
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return renderPersonalInfoForm();
      case 1:
        return renderContactAddressForm();
      case 2:
        return renderParentGuardianForm();
      case 3:
        return renderAcademicDetailsForm();
      case 4:
        return renderCourseSubjectsForm();
      case 5:
        return renderDocumentsUploadForm();
      default:
        return null;
    }
  };

  // Main render
  return (
    <Box>
      {loading && <Loading message="Adding student..." />}
      
      <PageHeader
        title="Add New Student"
        subtitle="Enter student details to register in the system"
        sx={{ mb: 4 }}
      />
      
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}
      
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/admin/students')}
        sx={{ mb: 3 }}
      >
        Back to Students
      </Button>
      
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        
        <Box sx={{ mt: 4, mb: 4 }}>
          {getStepContent(activeStep)}
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            startIcon={<ArrowBackIcon />}
          >
            Back
          </Button>
          
          <Button
            variant="contained"
            color="primary"
            onClick={handleNext}
            endIcon={activeStep === steps.length - 1 ? <SaveIcon /> : <ArrowForwardIcon />}
          >
            {activeStep === steps.length - 1 ? 'Submit' : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default AddStudent;
