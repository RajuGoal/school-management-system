// @ts-ignore
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import * as yup from 'yup';
import { useFormik } from 'formik';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Department interface
interface Department {
  id: string;
  name: string;
}

// Default departments (can be replaced with API data later)
const defaultDepartments = [
  { id: '1', name: 'Science' },
  { id: '2', name: 'Humanities' },
  { id: '3', name: 'Mathematics' },
  { id: '4', name: 'Technology' },
  { id: '5', name: 'Languages' },
  { id: '6', name: 'Physical Education' },
  { id: '7', name: 'Arts' }
];

// Teacher interface
interface Teacher {
  _id: string;
  name: string;
}

// Validation schema
const validationSchema = yup.object({
  name: yup.string().required('Subject name is required'),
  code: yup.string().required('Subject code is required').matches(/^[A-Z]{2,4}[0-9]{3}$/, 'Format should be like MATH101, CS202, etc.'),
  department: yup.string().required('Department is required'),
  teacherId: yup.string(),
  credits: yup.number().min(1).max(6).required('Credits are required'),
  description: yup.string().min(10, 'Description should be at least 10 characters')
});

interface FormValues {
  name: string;
  code: string;
  department: string;
  teacherId: string;
  teacherName: string;
  credits: number;
  description: string;
}

const AddSubject: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [departments] = useState<Department[]>(defaultDepartments);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Check if token exists on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('Token in localStorage:', token ? 'Present (starts with: ' + token.substring(0, 10) + '...)' : 'Missing');
    
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      setError('You are not authenticated. Please log in again.');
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
      setError(err.message || 'Failed to load teachers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchTeachers();
  }, []);

  const formik = useFormik<FormValues>({
    initialValues: {
      name: '',
      code: '',
      department: '',
      teacherId: '',
      teacherName: '',
      credits: 3,
      description: ''
    },
    validationSchema: validationSchema,
    onSubmit: async (values: FormValues) => {
      setSubmitting(true);
      
      try {
        // Check if token exists
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Authentication token not found. Please log in again.');
        }
        
        // If teacher is selected, add the teacher name
        if (values.teacherId) {
          const teacher = teachers.find(t => t._id === values.teacherId);
          values.teacherName = teacher ? teacher.name : '';
        }
        
        console.log('Submitting subject data:', values);
        
        const response = await api.post<any>('/subjects', values);
        
        console.log('Subject creation API response:', response);
        
        if (!response.success) {
          throw new Error(response.error || 'Failed to create subject');
        }
        
        console.log('Subject created successfully:', response.data);
        setSuccessMessage('Subject added successfully!');
        
        // Navigate back to subjects list after a delay
        setTimeout(() => {
          navigate('/admin/subjects');
        }, 1500);
      } catch (err: any) {
        console.error('Error in subject creation:', err);
        setError(err.message || 'Failed to create subject. Please try again.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Update teacher name when teacher id changes
  useEffect(() => {
    if (formik.values.teacherId) {
      const selectedTeacher = teachers.find(t => t._id === formik.values.teacherId);
      if (selectedTeacher) {
        formik.setFieldValue('teacherName', selectedTeacher.name);
      }
    } else {
      formik.setFieldValue('teacherName', '');
    }
  }, [formik.values.teacherId, teachers]);

  if (loading) {
    return <Loading message="Loading..." />;
  }

  return (
    <Box>
      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" variant="filled" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar 
        open={!!successMessage} 
        autoHideDuration={4000} 
        onClose={() => setSuccessMessage(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setSuccessMessage(null)} severity="success" variant="filled" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>

      <PageHeader
        title="Add New Subject"
        subtitle="Create a new subject in the system"
      />

      <Card sx={{ p: 3, borderRadius: 2 }}>
        <Box component="form" onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Subject Name"
                value={formik.values.name}
                onChange={formik.handleChange}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                margin="normal"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="code"
                name="code"
                label="Subject Code"
                placeholder="e.g. MATH101"
                value={formik.values.code}
                onChange={formik.handleChange}
                error={formik.touched.code && Boolean(formik.errors.code)}
                helperText={formik.touched.code && formik.errors.code}
                margin="normal"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl 
                fullWidth 
                margin="normal"
                error={formik.touched.department && Boolean(formik.errors.department)}
              >
                <InputLabel id="department-label">Department</InputLabel>
                <Select
                  labelId="department-label"
                  id="department"
                  name="department"
                  value={formik.values.department}
                  onChange={formik.handleChange}
                  label="Department"
                >
                  <MenuItem value="">
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select department</Typography>
                  </MenuItem>
                  {departments.map((dept: Department) => (
                    <MenuItem key={dept.id} value={dept.name}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </Select>
                {formik.touched.department && formik.errors.department && (
                  <FormHelperText>{formik.errors.department}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl 
                fullWidth 
                margin="normal"
                error={formik.touched.teacherId && Boolean(formik.errors.teacherId)}
              >
                <InputLabel id="teacher-label">Teacher</InputLabel>
                <Select
                  labelId="teacher-label"
                  id="teacherId"
                  name="teacherId"
                  value={formik.values.teacherId}
                  onChange={formik.handleChange}
                  label="Teacher"
                >
                  <MenuItem value="">
                    <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select teacher (optional)</Typography>
                  </MenuItem>
                  {teachers.map((teacher: Teacher) => (
                    <MenuItem key={teacher._id} value={teacher._id}>
                      {teacher.name}
                    </MenuItem>
                  ))}
                </Select>
                {formik.touched.teacherId && formik.errors.teacherId && (
                  <FormHelperText>{formik.errors.teacherId}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="credits"
                name="credits"
                label="Credits"
                type="number"
                InputProps={{ inputProps: { min: 1, max: 6 } }}
                value={formik.values.credits}
                onChange={formik.handleChange}
                error={formik.touched.credits && Boolean(formik.errors.credits)}
                helperText={formik.touched.credits && formik.errors.credits}
                margin="normal"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="description"
                name="description"
                label="Description"
                multiline
                rows={4}
                value={formik.values.description}
                onChange={formik.handleChange}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={formik.touched.description && formik.errors.description}
                margin="normal"
              />
            </Grid>
          </Grid>

          <Box mt={4} display="flex" justifyContent="space-between">
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/admin/subjects')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Save Subject'}
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default AddSubject; 