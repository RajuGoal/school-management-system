// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  useTheme,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Define class interface
interface ClassModel {
  _id: string;
  name: string;
  grade: number;
  section: string;
  classTeacher: string;
  maxStudents: number;
  currentStudents: number;
  schedule?: {
    day: string;
    startTime: string;
    endTime: string;
  }[];
  room: string;
  createdAt?: string;
  updatedAt?: string;
}

const Classes: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [classes, setClasses] = useState<ClassModel[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  // Fetch classes from API
  const fetchClasses = async () => {
    setLoading(true);
    try {
      console.log('Fetching classes...');
      
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.get<any>('/classes');
      
      console.log('Classes API response:', response);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch classes');
      }
      
      // Server returns { success: true, data: [...classes] }
      if (response.data && Array.isArray(response.data)) {
        console.log('Classes received directly:', response.data);
        setClasses(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        console.log('Classes received in nested data property:', response.data.data);
        setClasses(response.data.data);
      } else {
        console.warn('Class data is not in expected format:', response.data);
        setClasses([]);
      }
      
      setError(null);
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      setError(err.message || 'Failed to load classes. Please try again.');
      setClasses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDeleteClass = async (id: string) => {
    try {
      console.log('Deleting class with ID:', id);
      
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.delete<any>(`/classes/${id}`);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to delete class');
      }
      
      console.log('Class deleted successfully');
      
      // Update the local state after successful deletion
      setClasses((prevClasses) => prevClasses.filter((cls) => cls._id !== id));
      setDeleteSuccess('Class deleted successfully');
    } catch (err: any) {
      console.error('Error deleting class:', err);
      setError(err.message || 'Failed to delete class. Please try again.');
    }
  };

  if (loading) {
    return <Loading message="Loading class data..." />;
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

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <PageHeader
          title="Class Management"
          subtitle="View and manage all classes"
        />
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={Link}
          to="/admin/classes/add"
          size="large"
          sx={{ borderRadius: 2 }}
        >
          Add New Class
        </Button>
      </Box>

      <Card elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Box 
          sx={{ 
            p: 2, 
            bgcolor: theme.palette.background.default,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Typography variant="h6">Class List</Typography>
          <Box>
            <IconButton size="small" sx={{ mr: 1 }}>
              <SearchIcon />
            </IconButton>
            <IconButton size="small">
              <FilterListIcon />
            </IconButton>
          </Box>
        </Box>
        <Divider />

        <TableContainer component={Paper} elevation={0}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)' }}>
              <TableRow>
                <TableCell>Class Name</TableCell>
                <TableCell>Section</TableCell>
                <TableCell>Class Teacher</TableCell>
                <TableCell align="center">Strength</TableCell>
                <TableCell>Room Number</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {classes
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((cls: ClassModel) => (
                  <TableRow 
                    key={cls._id} 
                    hover
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell component="th" scope="row">
                      <Typography variant="body2" fontWeight="medium">{cls.name}</Typography>
                      <Typography variant="caption" color="textSecondary">Grade {cls.grade}</Typography>
                    </TableCell>
                    <TableCell>{cls.section}</TableCell>
                    <TableCell>{cls.classTeacher}</TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center">
                        <Typography variant="body2">
                          {cls.currentStudents}/{cls.maxStudents}
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={(cls.currentStudents / cls.maxStudents) * 100}
                          sx={{ 
                            width: 50, 
                            ml: 1, 
                            height: 6, 
                            borderRadius: 3,
                            bgcolor: theme.palette.grey[200],
                            '& .MuiLinearProgress-bar': {
                              bgcolor: 
                                (cls.currentStudents / cls.maxStudents) > 0.9 
                                  ? theme.palette.error.main 
                                  : (cls.currentStudents / cls.maxStudents) > 0.7 
                                  ? theme.palette.warning.main 
                                  : theme.palette.success.main
                            }
                          }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>{cls.room}</TableCell>
                    <TableCell align="center">
                      <IconButton 
                        size="small" 
                        component={Link} 
                        to={`/admin/classes/edit/${cls._id}`}
                        sx={{ color: theme.palette.info.main, mr: 1 }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        onClick={() => handleDeleteClass(cls._id)}
                        sx={{ color: theme.palette.error.main }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
              ))}
              {classes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography variant="body1" color="textSecondary">
                      No classes found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={classes.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>
    </Box>
  );
};

export default Classes;
