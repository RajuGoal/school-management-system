import React, { useState, useEffect } from 'react';
import { Box, Button } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { Teacher } from '../../types';
import PageHeader from '../../components/common/PageHeader';
import TeacherForm from '../../components/teacher/TeacherForm';
import AlertMessage from '../../components/common/AlertMessage';
import Loading from '../../components/common/Loading';
import teacherService from '../../services/teacherService';

const EditTeacher: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTeacher(id);
    }
  }, [id]);

  const fetchTeacher = async (teacherId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await teacherService.getTeacherById(teacherId);
      
      if (response.success && response.data) {
        setTeacher(response.data);
      } else {
        setError(response.error || 'Failed to fetch teacher details');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching teacher details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (teacherData: Teacher) => {
    if (!id) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      const response = await teacherService.updateTeacher(id, teacherData);
      
      if (response.success && response.data) {
        setSuccess(true);
        
        // Redirect to teachers list after 2 seconds
        setTimeout(() => {
          navigate('/admin/teachers');
        }, 2000);
      } else {
        setError(response.error || 'Failed to update teacher');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while updating teacher');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/teachers');
  };

  if (loading) {
    return <Loading message="Loading teacher details..." />;
  }

  if (!teacher && !loading) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{ mb: 2 }}
        >
          Back to Teachers
        </Button>
        
        <AlertMessage
          type="error"
          message="Teacher not found or an error occurred while loading data."
          open={true}
        />
      </Box>
    );
  }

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
        title={`Edit Teacher: ${teacher?.fullName}`} 
        subtitle="Update teacher information"
      />
      
      {success && (
        <AlertMessage
          type="success"
          message="Teacher updated successfully! Redirecting..."
          open={success}
        />
      )}
      
      <Box mt={3}>
        {teacher && (
          <TeacherForm 
            initialData={teacher}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            error={error}
          />
        )}
      </Box>
    </Box>
  );
};

export default EditTeacher; 