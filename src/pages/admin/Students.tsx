// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Paper,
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
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Print as PrintIcon,
  CloudDownload as CloudDownloadIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';

interface Student {
  _id: string;
  name: string;
  rollNumber: string;
  gender: string;
  grade?: string;
  class?: string;
  dateOfBirth: string;
  parentName: string;
  parentPhone?: string;
  contactNumber?: string;
  phone?: string;
  email: string;
  address: string;
  bloodGroup: string;
  joinDate?: string;
  joiningDate?: string;
  status?: string;
  photo?: string;
}

// Mock data for fallback when API fails
const MOCK_STUDENTS: Student[] = [
  {
    _id: '1',
    name: 'John Doe',
    rollNumber: 'S001',
    gender: 'Male',
    class: 'Class 10',
    dateOfBirth: '2005-05-15',
    parentName: 'Robert Doe',
    contactNumber: '555-123-4567',
    email: 'john.doe@example.com',
    address: '123 School St',
    bloodGroup: 'O+',
    joiningDate: '2022-04-10',
    status: 'active',
  },
  {
    _id: '2',
    name: 'Jane Smith',
    rollNumber: 'S002',
    gender: 'Female',
    class: 'Class 10',
    dateOfBirth: '2005-07-22',
    parentName: 'Michael Smith',
    contactNumber: '555-987-6543',
    email: 'jane.smith@example.com',
    address: '456 Education Ave',
    bloodGroup: 'A+',
    joiningDate: '2022-04-12',
    status: 'active',
  },
];

const Students: React.FC = () => {
  console.log("Students component rendering");
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch students from API
    const fetchStudents = async () => {
      console.log("Fetching students...");
      try {
        setLoading(true);
        
        // Get authentication token from localStorage
        const token = localStorage.getItem('token');
        console.log("Authentication token:", token ? "Token exists" : "No token found");
        if (!token) {
          throw new Error('Authentication token not found');
        }
        
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        console.log("Using API URL:", API_URL);
        
        const response = await fetch(`${API_URL}/students`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        console.log("Response status:", response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error response:', errorText);
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log("Response data:", data);
        
        if (data.success) {
          setStudents(data.data);
          setFilteredStudents(data.data);
        } else {
          throw new Error(data.message || 'Failed to fetch students');
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching students:', error);
        setError(error instanceof Error ? error.message : 'Failed to load students. Please try again later.');
        
        // If in development mode, use mock data as fallback
        if (import.meta.env.DEV) {
          console.log("Using mock data as fallback in development mode");
          setStudents(MOCK_STUDENTS);
          setFilteredStudents(MOCK_STUDENTS);
        }
        
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  useEffect(() => {
    // Filter students based on search query
    if (searchQuery.trim() === '') {
      setFilteredStudents(students);
    } else {
      const lowercasedQuery = searchQuery.toLowerCase();
      const filtered = students.filter((student: Student) => 
        student.name.toLowerCase().includes(lowercasedQuery) ||
        student.rollNumber.toLowerCase().includes(lowercasedQuery) ||
        student.class?.toLowerCase().includes(lowercasedQuery) ||
        student.email.toLowerCase().includes(lowercasedQuery)
      );
      setFilteredStudents(filtered);
    }
    setPage(0);
  }, [searchQuery, students]);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, studentId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedStudentId(studentId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedStudentId(null);
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) {
      handleMenuClose();
      return;
    }
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/students/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete student');
      }
      
      // Remove deleted student from state
      setStudents((prevStudents: Student[]) => prevStudents.filter((student: Student) => student._id !== id));
      handleMenuClose();
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('Failed to delete student. Please try again.');
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return theme.palette.success.main;
      case 'inactive':
        return theme.palette.error.main;
      default:
        return theme.palette.warning.main;
    }
  };

  if (loading) {
    return <Loading message="Loading student data..." />;
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" paragraph>
            Possible issues:
          </Typography>
          <ul>
            <li>The server might be offline or unreachable</li>
            <li>Your authentication token might be invalid or expired</li>
            <li>There might be a network connectivity issue</li>
          </ul>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" onClick={() => window.location.reload()}>
            Retry
          </Button>
          <Button 
            variant="outlined" 
            component={Link} 
            to="/debug"
          >
            Debug Authentication
          </Button>
          <Button 
            variant="outlined" 
            color="error" 
            onClick={() => {
              localStorage.clear();
              window.location.href = '/login';
            }}
          >
            Clear Data & Login Again
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <PageHeader
          title="Student Management"
          subtitle="View and manage all students"
        />
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          component={Link}
          to="/admin/students/add"
          size="large"
          sx={{ borderRadius: 2 }}
        >
          Add New Student
        </Button>
      </Box>

      <Card elevation={3} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Box 
          sx={{ 
            p: 2, 
            bgcolor: theme.palette.background.default,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2
          }}
        >
          <Typography variant="h6">Student List</Typography>
          
          <Box display="flex" alignItems="center" gap={1}>
            <TextField
              size="small"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ width: { xs: '100%', sm: 250 } }}
            />
            
            <Box>
              <Tooltip title="Filter">
                <IconButton size="small">
                  <FilterListIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Export">
                <IconButton size="small">
                  <CloudDownloadIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Print">
                <IconButton size="small">
                  <PrintIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Box>
        <Divider />

        <TableContainer component={Paper} elevation={0}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)' }}>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Roll Number</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.length > 0 ? (
                filteredStudents
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((student: Student) => (
                    <TableRow 
                      key={student._id} 
                      hover
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Avatar 
                            src={student.photo} 
                            alt={student.name}
                            sx={{ 
                              width: 40, 
                              height: 40, 
                              mr: 2,
                              bgcolor: student.photo ? 'transparent' : theme.palette.primary.main
                            }}
                          >
                            {!student.photo && getInitials(student.name)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {student.name}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {student.gender} • {student.bloodGroup}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {student.class || student.grade || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {student.rollNumber}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Joined: {(student.joiningDate || student.joinDate) 
                            ? new Date(student.joiningDate || student.joinDate || '').toLocaleDateString() 
                            : 'Unknown'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" flexDirection="column" gap={0.5}>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            <EmailIcon fontSize="small" color="action" sx={{ fontSize: 14 }} />
                            <Typography variant="caption">{student.email}</Typography>
                          </Box>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            <PhoneIcon fontSize="small" color="action" sx={{ fontSize: 14 }} />
                            <Typography variant="caption">{student.contactNumber || student.phone || student.parentPhone || 'N/A'}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={student.status 
                            ? student.status.charAt(0).toUpperCase() + student.status.slice(1) 
                            : 'Active'} 
                          size="small"
                          sx={{ 
                            bgcolor: getStatusColor(student.status || 'active') + '20',
                            color: getStatusColor(student.status || 'active'),
                            fontWeight: 'medium',
                            textTransform: 'capitalize'
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton 
                          size="small" 
                          component={Link} 
                          to={`/admin/students/view/${student._id}`}
                          sx={{ color: theme.palette.info.main, mr: 1 }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          component={Link} 
                          to={`/admin/students/edit/${student._id}`}
                          sx={{ color: theme.palette.success.main, mr: 1 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton 
                          size="small"
                          onClick={(e: React.MouseEvent<HTMLElement>) => handleMenuOpen(e, student._id)}
                          sx={{ color: theme.palette.text.secondary }}
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography variant="body1" color="textSecondary">
                      No students found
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
          count={filteredStudents.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem component={Link} to={`/admin/students/view/${selectedStudentId}`}>
          <VisibilityIcon fontSize="small" sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem component={Link} to={`/admin/students/edit/${selectedStudentId}`}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit Student
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => selectedStudentId && handleDeleteStudent(selectedStudentId)} sx={{ color: theme.palette.error.main }}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete Student
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Students; 