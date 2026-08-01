import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
  Alert,
  AlertTitle,
  Stack,
  InputAdornment,
  Divider,
  useTheme,
  SelectChangeEvent,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  AttachFile as AttachFileIcon,
  Close as CloseIcon,
  School as SchoolIcon,
  Subject as SubjectIcon,
  CalendarToday as CalendarIcon,
  Description as DescriptionIcon,
  Title as TitleIcon,
  Assignment as AssignmentIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import PageHeader from '../../components/common/PageHeader';
import api from '../../services/api';
import authService from '../../services/authService';

// Define Class type
interface ClassItem {
  _id: string;
  name: string;
  grade: number;
  section: string;
  subjects: SubjectItem[];
}

// Define Subject type
interface SubjectItem {
  _id: string;
  name: string;
}

const AssignmentCreate: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    class: '',
    subject: '',
    dueDate: null as Date | null,
    maxMarks: 100,
  });
  
  // Form validation errors
  const [formErrors, setFormErrors] = useState({
    title: '',
    description: '',
    class: '',
    subject: '',
    dueDate: '',
    maxMarks: '',
  });
  
  useEffect(() => {
    fetchClasses();
  }, []);
  
  useEffect(() => {
    // When a class is selected, filter subjects for that class
    if (formData.class) {
      const selectedClass = classes.find(c => c._id === formData.class);
      if (selectedClass) {
        setSubjects(selectedClass.subjects || []);
        // Reset subject selection when class changes
        setFormData(prev => ({
          ...prev,
          subject: ''
        }));
      }
    } else {
      setSubjects([]);
    }
  }, [formData.class, classes]);
  
  const fetchClasses = async () => {
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.get<any>('/classes');
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch classes');
      }
      
      const classesData = response.data && Array.isArray(response.data) 
        ? response.data 
        : (response.data && Array.isArray(response.data.data) 
          ? response.data.data 
          : []);
          
      setClasses(classesData);
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      setError(err.message || 'Failed to load classes. Please try again.');
    }
  };
  
  const validateForm = (): boolean => {
    const errors = {
      title: '',
      description: '',
      class: '',
      subject: '',
      dueDate: '',
      maxMarks: '',
    };
    
    let isValid = true;
    
    if (!formData.title.trim()) {
      errors.title = 'Assignment title is required';
      isValid = false;
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Assignment description is required';
      isValid = false;
    }
    
    if (!formData.class) {
      errors.class = 'Please select a class';
      isValid = false;
    }
    
    if (!formData.subject) {
      errors.subject = 'Please select a subject';
      isValid = false;
    }
    
    if (!formData.dueDate) {
      errors.dueDate = 'Due date is required';
      isValid = false;
    } else {
      // Ensure due date is in the future
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (formData.dueDate < today) {
        errors.dueDate = 'Due date must be in the future';
        isValid = false;
      }
    }
    
    if (formData.maxMarks <= 0) {
      errors.maxMarks = 'Maximum marks must be greater than 0';
      isValid = false;
    }
    
    setFormErrors(errors);
    return isValid;
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
    const { name, value } = e.target;
    if (name) {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };
  
  const handleSelectChange = (e: SelectChangeEvent) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleDateChange = (date: Date | null) => {
    setFormData(prev => ({
      ...prev,
      dueDate: date
    }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const payload = {
        title: formData.title,
        description: formData.description,
        class: formData.class,
        subject: formData.subject,
        dueDate: formData.dueDate,
        maxMarks: formData.maxMarks,
      };
      
      const response = await api.post<any>('/assignments', payload);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to create assignment');
      }
      
      setSuccess('Assignment created successfully!');
      
      // Redirect after a brief delay
      setTimeout(() => {
        navigate('/teacher/assignments');
      }, 1500);
      
    } catch (err: any) {
      console.error('Error creating assignment:', err);
      setError(err.message || 'Failed to create assignment. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Box>
      <PageHeader
        title="Create Assignment"
        subtitle="Create a new assignment for your class"
        actionText="Back to Assignments"
        onActionClick={() => navigate('/teacher/assignments')}
      />
      
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
        >
          <AlertTitle>Error</AlertTitle>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert 
          severity="success" 
          sx={{ mb: 3 }}
        >
          <AlertTitle>Success</AlertTitle>
          {success}
        </Alert>
      )}
      
      <Paper 
        component="form" 
        onSubmit={handleSubmit}
        sx={{ 
          p: 3, 
          borderRadius: 2, 
          boxShadow: theme.shadows[3],
          mb: 4
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Typography 
            variant="h6" 
            color="primary" 
            sx={{ mb: 3, display: 'flex', alignItems: 'center' }}
          >
            <AssignmentIcon sx={{ mr: 1 }} />
            Assignment Details
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Assignment Title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                error={!!formErrors.title}
                helperText={formErrors.title}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <TitleIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.class}>
                <InputLabel id="class-label">Class</InputLabel>
                <Select
                  labelId="class-label"
                  name="class"
                  value={formData.class}
                  onChange={handleSelectChange}
                  label="Class"
                  startAdornment={
                    <InputAdornment position="start">
                      <SchoolIcon />
                    </InputAdornment>
                  }
                >
                  {classes.map((classItem) => (
                    <MenuItem key={classItem._id} value={classItem._id}>
                      Grade {classItem.grade} {classItem.section}
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.class && <FormHelperText>{formErrors.class}</FormHelperText>}
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.subject} disabled={!formData.class}>
                <InputLabel id="subject-label">Subject</InputLabel>
                <Select
                  labelId="subject-label"
                  name="subject"
                  value={formData.subject}
                  onChange={handleSelectChange}
                  label="Subject"
                  startAdornment={
                    <InputAdornment position="start">
                      <SubjectIcon />
                    </InputAdornment>
                  }
                >
                  {subjects.map((subject) => (
                    <MenuItem key={subject._id} value={subject._id}>
                      {subject.name}
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.subject && <FormHelperText>{formErrors.subject}</FormHelperText>}
                {!formData.class && <FormHelperText>Select a class first</FormHelperText>}
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <DatePicker
                label="Due Date"
                value={formData.dueDate}
                onChange={handleDateChange}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!formErrors.dueDate,
                    helperText: formErrors.dueDate,
                    InputProps: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarIcon />
                        </InputAdornment>
                      ),
                    }
                  }
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Maximum Marks"
                name="maxMarks"
                value={formData.maxMarks}
                onChange={handleInputChange}
                error={!!formErrors.maxMarks}
                helperText={formErrors.maxMarks}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AssignmentIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Assignment Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                error={!!formErrors.description}
                helperText={formErrors.description}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <DescriptionIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
          
          <Divider sx={{ my: 3 }} />
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/teacher/assignments')}
              startIcon={<CloseIcon />}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={loading}
              startIcon={<SaveIcon />}
            >
              Create Assignment
            </Button>
          </Box>
        </motion.div>
      </Paper>
    </Box>
  );
};

export default AssignmentCreate; 