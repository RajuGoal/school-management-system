// @ts-ignore
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Paper,
  IconButton,
  Chip,
  TextField,
  Alert,
  Snackbar
} from '@mui/material';
import { 
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon 
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Subject interface
interface Subject {
  _id: string;
  name: string;
  code: string;
  department: string;
  teacherName: string;
  credits: number;
  description: string;
}

const Subjects: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  // Fetch subjects from API
  const fetchSubjects = async () => {
    setLoading(true);
    try {
      console.log('Fetching subjects...');
      
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.get<any>('/subjects');
      
      console.log('Subjects API response:', response);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch subjects');
      }
      
      // Server returns { success: true, data: [...subjects] }
      if (response.data && Array.isArray(response.data)) {
        console.log('Subjects received directly:', response.data);
        setSubjects(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        console.log('Subjects received in nested data property:', response.data.data);
        setSubjects(response.data.data);
      } else {
        console.warn('Subject data is not in expected format:', response.data);
        setSubjects([]);
      }
      
      setError(null);
    } catch (err: any) {
      console.error('Error fetching subjects:', err);
      setError(err.message || 'Failed to load subjects. Please try again.');
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Handle subject deletion
  const handleDeleteSubject = async (id: string) => {
    try {
      console.log('Deleting subject with ID:', id);
      
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.delete<any>(`/subjects/${id}`);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to delete subject');
      }
      
      console.log('Subject deleted successfully');
      
      // Update the local state after successful deletion
      setSubjects((prevSubjects) => prevSubjects.filter((subj) => subj._id !== id));
      setDeleteSuccess('Subject deleted successfully');
    } catch (err: any) {
      console.error('Error deleting subject:', err);
      setError(err.message || 'Failed to delete subject. Please try again.');
    }
  };

  const filteredSubjects = subjects.filter((subject: Subject) =>
    subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    subject.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    subject.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (subject.teacherName && subject.teacherName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return <Loading message="Loading subjects data..." />;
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
        open={!!deleteSuccess} 
        autoHideDuration={4000} 
        onClose={() => setDeleteSuccess(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setDeleteSuccess(null)} severity="success" variant="filled" sx={{ width: '100%' }}>
          {deleteSuccess}
        </Alert>
      </Snackbar>

      <PageHeader
        title="Subject Management"
        subtitle="Add, view, and manage school subjects"
      />

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: 500 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search subjects..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
            }}
            sx={{ mr: 2 }}
          />
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={{ borderRadius: 2 }}
          onClick={() => navigate('/admin/subjects/add')}
        >
          Add New Subject
        </Button>
      </Box>

      <Card sx={{ mb: 3, borderRadius: 2, overflow: 'hidden' }}>
        <TableContainer component={Paper} elevation={0}>
          <Table>
            <TableHead sx={{ bgcolor: 'rgba(0, 0, 0, 0.04)' }}>
              <TableRow>
                <TableCell>Subject Name</TableCell>
                <TableCell>Subject Code</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Teacher</TableCell>
                <TableCell>Credits</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredSubjects.length > 0 ? (
                filteredSubjects.map((subject: Subject) => (
                  <TableRow key={subject._id} hover>
                    <TableCell>{subject.name}</TableCell>
                    <TableCell>
                      <Chip 
                        label={subject.code} 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{subject.department}</TableCell>
                    <TableCell>{subject.teacherName || "Not assigned"}</TableCell>
                    <TableCell>{subject.credits}</TableCell>
                    <TableCell align="right">
                      <IconButton 
                        size="small" 
                        color="primary"
                        onClick={() => navigate(`/admin/subjects/edit/${subject._id}`)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleDeleteSubject(subject._id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography variant="body1" color="textSecondary">
                      No subjects found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default Subjects; 