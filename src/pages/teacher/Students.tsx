// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Box,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useTheme,
  Alert,
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Mail as MailIcon,
  Phone as PhoneIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Define Student type
interface Student {
  _id: string;
  name: string;
  rollNumber: string;
  class: string;
  photo?: string;
  gender: string;
  email: string;
  phone: string;
  attendance: number | {
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };
  performance: string;
}

// Define Class type
interface ClassItem {
  _id: string;
  name: string;
  subject?: string;
  grade: number;
  section: string;
}

const TeacherStudents: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  
  const queryParams = new URLSearchParams(location.search);
  const classIdParam = queryParams.get('class');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>(classIdParam || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [refreshing, setRefreshing] = useState(false);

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
      setClasses([]);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const endpoint = selectedClass 
        ? `/students?class=${selectedClass}` 
        : '/students';
      
      const response = await api.get<any>(endpoint);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch students');
      }
      
      const studentsData = response.data && Array.isArray(response.data) 
        ? response.data 
        : (response.data && Array.isArray(response.data.data) 
          ? response.data.data 
          : []);
          
      setStudents(studentsData);
      setFilteredStudents(studentsData);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching students:', err);
      setError(err.message || 'Failed to load students. Please try again.');
      setStudents([]);
      setFilteredStudents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, [selectedClass]);

  useEffect(() => {
    let filtered = students;
    
    // Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.name.toLowerCase().includes(query) ||
          student.rollNumber.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query)
      );
    }
    
    setFilteredStudents(filtered);
    setPage(0);
  }, [searchQuery, students]);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleClassChange = (event: SelectChangeEvent) => {
    const classId = event.target.value;
    setSelectedClass(classId);
    
    // Update URL query parameter
    if (classId) {
      navigate(`/teacher/students?class=${classId}`);
    } else {
      navigate('/teacher/students');
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStudents();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'Excellent':
        return theme.palette.success.main;
      case 'Good':
        return theme.palette.info.main;
      case 'Average':
        return theme.palette.warning.main;
      case 'Needs Improvement':
        return theme.palette.error.main;
      default:
        return theme.palette.text.secondary;
    }
  };

  const getClassName = (classId: string) => {
    const classItem = classes.find(c => c._id === classId);
    return classItem ? `Grade ${classItem.grade} ${classItem.section}` : '';
  };

  if (loading && !refreshing) {
    return <Loading message="Loading students data..." />;
  }

  return (
    <Box>
      <PageHeader
        title="Students"
        subtitle="View and manage students in your classes"
      />

      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          action={
            <IconButton
              color="inherit"
              size="small"
              onClick={handleRefresh}
            >
              <RefreshIcon />
            </IconButton>
          }
        >
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mt: 1, mb: 3 }}>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel id="class-filter-label">Filter by Class</InputLabel>
            <Select
              labelId="class-filter-label"
              id="class-filter"
              value={selectedClass}
              onChange={handleClassChange}
              label="Filter by Class"
            >
              <MenuItem value="">All Classes</MenuItem>
              {classes.map((classItem) => (
                <MenuItem key={classItem._id} value={classItem._id}>
                  Grade {classItem.grade} {classItem.section} {classItem.subject ? `- ${classItem.subject}` : ''}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            placeholder="Search by name, roll number, or email"
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Grid>
      </Grid>

      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Roll Number</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Attendance</TableCell>
                <TableCell>Performance</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body1" sx={{ py: 3 }}>
                      No students found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((student) => (
                    <TableRow
                      key={student._id}
                      component={motion.tr}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      hover
                    >
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          {student.photo ? (
                            <Avatar src={student.photo} alt={student.name} sx={{ mr: 2 }} />
                          ) : (
                            <Avatar sx={{ mr: 2, bgcolor: theme.palette.primary.main }}>
                              {getInitials(student.name)}
                            </Avatar>
                          )}
                          <Box>
                            <Typography variant="body1" fontWeight="medium">
                              {student.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {student.gender}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>{student.rollNumber}</TableCell>
                      <TableCell>{student.class}</TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" display="flex" alignItems="center" gap={0.5}>
                            <MailIcon fontSize="small" color="action" /> {student.email}
                          </Typography>
                          <Typography variant="body2" display="flex" alignItems="center" gap={0.5}>
                            <PhoneIcon fontSize="small" color="action" /> {student.phone}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography 
                          variant="body2" 
                          color={
                            typeof student.attendance === 'object'
                              ? (student.attendance.percentage < 80 ? 'error' : 'success.main')
                              : (student.attendance < 80 ? 'error' : 'success.main')
                          }
                          fontWeight="medium"
                        >
                          {typeof student.attendance === 'object' 
                            ? `${student.attendance.percentage}%` 
                            : `${student.attendance}%`}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography 
                          variant="body2" 
                          style={{ color: getPerformanceColor(student.performance) }}
                          fontWeight="medium"
                        >
                          {student.performance}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Details">
                          <IconButton 
                            component={Link} 
                            to={`/teacher/students/${student._id}`}
                            size="small"
                            color="primary"
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filteredStudents.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default TeacherStudents; 