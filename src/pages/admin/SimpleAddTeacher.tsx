import React, { useState, useEffect } from 'react';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import SimpleTeacherForm from '../../components/teacher/SimpleTeacherForm';
import AlertMessage from '../../components/common/AlertMessage';
import api from '../../services/api';

// Interface that directly matches our database model
interface TeacherData {
  name: string;
  email: string;
  phone: string;
  address: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  joinDate: string;
  qualification: string;
  experience: number;
  salary: number;
  subject: string;
  employeeId: string;
}

const SimpleAddTeacher: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  
  useEffect(() => {
    // Check if token exists in localStorage
    const authToken = localStorage.getItem('token');
    setToken(authToken);
    console.log("Authentication token:", authToken ? "exists" : "not found");
  }, []);

  const handleSubmit = async (teacherData: TeacherData) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      console.log('Submitting teacher data:', teacherData);
      console.log('Token in localStorage:', localStorage.getItem('token'));
      
      // Validate required fields 
      const requiredFields = ['name', 'email', 'phone', 'address', 'gender', 'dateOfBirth', 
                              'joinDate', 'qualification', 'subject', 'employeeId', 'experience', 'salary'];
      const missingFields = requiredFields.filter(field => !teacherData[field as keyof TeacherData]);
      
      if (missingFields.length > 0) {
        console.error('Missing required fields:', missingFields);
        setError(`Missing required fields: ${missingFields.join(', ')}`);
        setIsSubmitting(false);
        return;
      }

      // Log request headers and URL for debugging
      console.log('Request URL:', `${(api as any).baseURL || 'http://localhost:5000/api'}/teachers`);
      
      // Directly call the API without the service layer transformation
      const response = await api.post('/teachers', teacherData);
      console.log('API response:', response);
      
      if (response.success && response.data) {
        console.log('Teacher added successfully:', response.data);
        setSuccess(true);
        
        // Redirect to teachers list after 2 seconds
        setTimeout(() => {
          navigate('/admin/teachers');
        }, 2000);
      } else {
        console.error('Failed to add teacher:', response.error);
        setError(response.error || 'Failed to add teacher. Please check the server logs.');
      }
    } catch (err: any) {
      console.error('Error in SimpleAddTeacher:', err);
      if (err.response) {
        console.error('Server response:', err.response.data);
        setError(err.response.data?.error || err.message || 'Server error. Check the console for details.');
      } else {
        setError(err.message || 'An error occurred while adding teacher');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/teachers');
  };

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={handleBack}
        sx={{ mb: 2 }}
      >
        Back to Teachers
      </Button>
      
      <PageHeader 
        title="Add New Teacher (Simple Form)" 
        subtitle="Fill out the form to add a new teacher"
      />
      
      {!token && (
        <AlertMessage
          type="warning"
          message="You may not be logged in. Please log in again if you encounter issues."
          open={!token}
        />
      )}
      
      {success && (
        <AlertMessage
          type="success"
          message="Teacher added successfully! Redirecting..."
          open={success}
        />
      )}
      
      <Box mt={3}>
        <SimpleTeacherForm 
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          error={error}
        />
      </Box>
    </Box>
  );
};

export default SimpleAddTeacher; 