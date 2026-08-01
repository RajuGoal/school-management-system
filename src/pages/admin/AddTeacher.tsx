import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { Teacher } from '../../types';
import PageHeader from '../../components/common/PageHeader';
import TeacherForm from '../../components/teacher/TeacherForm';
import AlertMessage from '../../components/common/AlertMessage';
import teacherService from '../../services/teacherService';

const AddTeacher: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (teacherData: Teacher) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      const response = await teacherService.createTeacher(teacherData);
      
      if (response.success && response.data) {
        setSuccess(true);
        
        // Redirect to teachers list after 2 seconds
        setTimeout(() => {
          navigate('/admin/teachers');
        }, 2000);
      } else {
        setError(response.error || 'Failed to add teacher');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while adding teacher');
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
        title="Add New Teacher" 
        subtitle="Fill out the form to add a new teacher"
      />
      
      {success && (
        <AlertMessage
          type="success"
          message="Teacher added successfully! Redirecting..."
          open={success}
        />
      )}
      
      <Box mt={3}>
        <TeacherForm 
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          error={error}
        />
      </Box>
    </Box>
  );
};

export default AddTeacher; 