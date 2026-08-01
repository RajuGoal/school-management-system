// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Alert,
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
  Snackbar,
  Stack,
  TextField,
  Typography,
  useTheme
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Teacher interface
interface Teacher {
  _id: string;
  name: string;
}

// Form validation schema
const validationSchema = yup.object({
  name: yup.string().required('Class name is required'),
  grade: yup.number().required('Grade is required').positive('Grade must be a positive number'),
  section: yup.string().required('Section is required'),
  classTeacher: yup.string().required('Class teacher is required'),
  maxStudents: yup.number().required('Maximum students is required').positive('Must be a positive number'),
  room: yup.string().required('Room number is required'),
});

// Form interface - matches the Class model
interface ClassFormInputs {
  name: string;
  grade: number;
  section: string;
  classTeacher: string;
  maxStudents: number;
  currentStudents: number;
  room: string;
  schedule?: {
    day: string;
    startTime: string;
    endTime: string;
  }[];
}

const defaultValues: ClassFormInputs = {
  name: '',
  grade: 1,
  section: 'A',
  classTeacher: '',
  maxStudents: 30,
  currentStudents: 0,
  room: '',
  schedule: []
};

const AddClass: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // Initialize form with react-hook-form
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ClassFormInputs>({
    resolver: yupResolver(validationSchema) as any,
    defaultValues
  });

  // Check if token exists on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('Token in localStorage:', token ? 'Present (starts with: ' + token.substring(0, 10) + '...)' : 'Missing');
    
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      setErrorMessage('You are not authenticated. Please log in again.');
      console.error('Authentication token not found');
    }
  }, []);

  // Fetch teachers from API
  const fetchTeachers = async () => {
    try {
      setLoading(true);
      console.log('Fetching teachers...');
      
      const response = await api.get<any>('/teachers');
      
      console.log('Teacher API response:', response);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch teachers');
      }
      
      // Server returns { success: true, data: [...teachers] }
      if (response.data && Array.isArray(response.data)) {
        console.log('Teachers received directly:', response.data);
        setTeachers(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        console.log('Teachers received in nested data property:', response.data.data);
        setTeachers(response.data.data);
      } else {
        console.warn('Teacher data is not in expected format:', response.data);
        setTeachers([]);
      }
    } catch (err: any) {
      console.error('Error in fetchTeachers:', err);
      setErrorMessage(err.message || 'Failed to load teachers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchTeachers();
  }, []);

  // Form submission handler
  const onSubmit = async (data: ClassFormInputs) => {
    setSubmitting(true);
    setErrorMessage('');
    
    try {
      // Check if token exists
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      // Make sure data format matches server expectations
      const classData = {
        name: data.name,
        grade: Number(data.grade),
        section: data.section,
        classTeacher: data.classTeacher,
        maxStudents: Number(data.maxStudents),
        currentStudents: 0,
        room: data.room,
        // Optional empty schedule array to avoid validation issues
        schedule: []
      };
      
      console.log('Submitting class data:', classData);
      
      // Use our API service for better error handling
      const response = await api.post<any>('/classes', classData);
      
      console.log('Class creation API response:', response);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to create class');
      }
      
      console.log('Class created successfully:', response.data);
      setSuccessMessage('Class added successfully!');
      
      // Reset form after successful submission
      reset(defaultValues);
      
      // Navigate back to classes list after a delay
      setTimeout(() => {
        navigate('/admin/classes');
      }, 1500);
    } catch (err: any) {
      console.error('Error in class creation:', err);
      setErrorMessage(err.message || 'Failed to create class. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading message="Loading..." />;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <PageHeader
          title="Add New Class"
          subtitle="Create a new class with all details"
        />
        <Button
          variant="outlined"
          color="primary"
          startIcon={<ArrowBackIcon />}
          component={Link}
          to="/admin/classes"
          sx={{ borderRadius: 2 }}
        >
          Back to Classes
        </Button>
      </Box>

      <Snackbar 
        open={!!successMessage} 
        autoHideDuration={6000} 
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSuccessMessage('')} 
          severity="success" 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>

      <Snackbar 
        open={!!errorMessage} 
        autoHideDuration={6000} 
        onClose={() => setErrorMessage('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setErrorMessage('')} 
          severity="error" 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>

      <Paper elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Box 
          sx={{ 
            p: 2, 
            bgcolor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText
          }}
        >
          <Typography variant="h6">Class Information</Typography>
          <Typography variant="body2">Fill in the details for the new class</Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Box p={3}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight="bold" mb={2}>
                  Basic Details
                </Typography>
                
                <Stack spacing={3}>
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Class Name"
                        variant="outlined"
                        fullWidth
                        error={!!errors.name}
                        helperText={errors.name?.message || "E.g., Grade 1, Class 5A, 10-B"}
                        placeholder="Enter class name"
                        required
                      />
                    )}
                  />

                  <Controller
                    name="grade"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Grade"
                        variant="outlined"
                        fullWidth
                        type="number"
                        InputProps={{ inputProps: { min: 1 } }}
                        error={!!errors.grade}
                        helperText={errors.grade?.message || "E.g., 1, 5, 10"}
                        placeholder="Enter grade number"
                        required
                      />
                    )}
                  />

                  <Controller
                    name="section"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Section"
                        variant="outlined"
                        fullWidth
                        error={!!errors.section}
                        helperText={errors.section?.message || "E.g., A, B, C"}
                        placeholder="Enter section"
                        required
                      />
                    )}
                  />

                  <Controller
                    name="classTeacher"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth error={!!errors.classTeacher} required>
                        <InputLabel id="class-teacher-label">Class Teacher</InputLabel>
                        <Select
                          {...field}
                          labelId="class-teacher-label"
                          label="Class Teacher"
                        >
                          <MenuItem value="" disabled>
                            <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select a teacher</Typography>
                          </MenuItem>
                          {teachers.map((teacher) => (
                            <MenuItem key={teacher._id} value={teacher.name}>
                              {teacher.name}
                            </MenuItem>
                          ))}
                        </Select>
                        <FormHelperText>
                          {errors.classTeacher?.message || "Assign a teacher for this class"}
                        </FormHelperText>
                      </FormControl>
                    )}
                  />
                </Stack>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" fontWeight="bold" mb={2}>
                  Additional Information
                </Typography>
                
                <Stack spacing={3}>
                  <Controller
                    name="maxStudents"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Maximum Students Capacity"
                        variant="outlined"
                        fullWidth
                        type="number"
                        InputProps={{ inputProps: { min: 1 } }}
                        error={!!errors.maxStudents}
                        helperText={errors.maxStudents?.message || "Maximum number of students allowed in class"}
                        required
                      />
                    )}
                  />

                  <Controller
                    name="room"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Room Number"
                        variant="outlined"
                        fullWidth
                        error={!!errors.room}
                        helperText={errors.room?.message || "Classroom location (e.g., A-101, Lab-3)"}
                        placeholder="E.g., A-101, Lab-3"
                        required
                      />
                    )}
                  />
                </Stack>
              </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            <Box display="flex" justifyContent="flex-end" gap={2}>
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => reset(defaultValues)}
                disabled={submitting}
              >
                Reset Form
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                disabled={submitting}
                sx={{ px: 3, py: 1 }}
              >
                {submitting ? 'Saving...' : 'Save Class'}
              </Button>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default AddClass;
