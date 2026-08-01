// @ts-ignore
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Card,
  CardContent,
  CircularProgress,
  Chip, 
  Divider,
  Grid,
  IconButton, 
  InputAdornment,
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
  Avatar,
  Alert,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  LinearProgress
} from '@mui/material';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreVertIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Badge as BadgeIcon,
  School as SchoolIcon,
  Refresh as RefreshIcon,
  VisibilityOutlined as ViewIcon,
  Download as DownloadIcon,
  Print as PrintIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Teacher } from '../../types';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertMessage from '../../components/common/AlertMessage';
import Loading from '../../components/common/Loading';
import teacherService from '../../services/teacherService';
import api from '../../services/api';

// Interface to match backend teacher model
interface BackendTeacher {
  _id?: string;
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
  classTeacher?: string;
  employeeId: string;
  createdAt?: string;
  updatedAt?: string;
}

const Teachers: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [qualificationFilter, setQualificationFilter] = useState('all');
  
  // Delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  
  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);

  // Get unique subjects and qualifications for filtering
  const subjects = ['all', ...Array.from(new Set(teachers.map(t => t.specialization || 'Unknown')))];
  const qualifications = ['all', ...Array.from(new Set(teachers.map(t => t.qualification || 'Unknown')))];
  
  useEffect(() => {
    fetchTeachers();
  }, []);
  
  useEffect(() => {
    filterTeachers();
  }, [searchQuery, teachers, subjectFilter, qualificationFilter]);

  // Apply all active filters
  const filterTeachers = () => {
    let filtered = [...teachers];
    
    // Apply search query filter
    if (searchQuery) {
      filtered = filtered.filter(
        (teacher: Teacher) =>
          teacher.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          teacher.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          teacher.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (teacher.specialization && teacher.specialization.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Apply subject filter
    if (subjectFilter !== 'all') {
      filtered = filtered.filter(teacher => teacher.specialization === subjectFilter);
    }
    
    // Apply qualification filter
    if (qualificationFilter !== 'all') {
      filtered = filtered.filter(teacher => teacher.qualification === qualificationFilter);
    }
    
    setFilteredTeachers(filtered);
    setPage(0);
  };

  // Convert backend teacher model to frontend model
  const mapBackendTeacherToFrontend = (backendTeacher: BackendTeacher): Teacher => {
    return {
      _id: backendTeacher._id,
      fullName: backendTeacher.name,
      gender: backendTeacher.gender,
      dateOfBirth: backendTeacher.dateOfBirth,
      contactNumber: backendTeacher.phone,
      email: backendTeacher.email,
      address: backendTeacher.address,
      nationality: 'Unknown', // Default if not present in backend model
      emergencyContact: backendTeacher.phone, // Default to phone if not available
      qualification: backendTeacher.qualification,
      specialization: backendTeacher.subject,
      certifications: [],
      languages: [],
      professionalMemberships: [],
      employeeId: backendTeacher.employeeId,
      designation: 'Teacher', // Default value
      department: backendTeacher.subject, // Use subject as department
      joiningDate: backendTeacher.joinDate,
      experience: backendTeacher.experience || 0,
      salary: backendTeacher.salary || 0,
      createdAt: backendTeacher.createdAt ? new Date(backendTeacher.createdAt) : new Date(),
      updatedAt: backendTeacher.updatedAt ? new Date(backendTeacher.updatedAt) : new Date()
    };
  };

  const fetchTeachers = async () => {
    setLoading(true);
    setError(null);
    setRefreshing(true);
    
    try {
      const response = await teacherService.getAllTeachers();
      
      if (response.success && response.data) {
        // Convert backend model to frontend model
        const mappedTeachers = Array.isArray(response.data) 
          ? response.data.map((teacher: any) => {
              // If the response already matches our Teacher interface
              if (teacher.fullName) {
                return teacher;
              }
              // If we need to map from backend format
              return mapBackendTeacherToFrontend(teacher);
            })
          : [];
        
        setTeachers(mappedTeachers);
        setFilteredTeachers(mappedTeachers);
      } else {
        setError(response.error || 'Failed to fetch teachers');
      }
    } catch (err: any) {
      console.error('Error fetching teachers:', err);
      setError(err.message || 'An error occurred while fetching teachers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleAddTeacher = () => {
    navigate('/admin/teachers/add');
  };

  const handleAddTeacherSimple = () => {
    navigate('/admin/teachers/simple-add');
  };

  const handleEditTeacher = (teacherId: string) => {
    navigate(`/admin/teachers/view/${teacherId}`);
  };

  const handleDeleteClick = (teacher: Teacher) => {
    setTeacherToDelete(teacher);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!teacherToDelete?._id) return;
    
    try {
      const response = await teacherService.deleteTeacher(teacherToDelete._id);
      
      if (response.success) {
        // Remove the deleted teacher from the list
        const updatedTeachers = teachers.filter((t: Teacher) => t._id !== teacherToDelete._id);
        setTeachers(updatedTeachers);
        setFilteredTeachers(updatedTeachers);
        setDeleteSuccess(true);
        
        // Hide success message after 3 seconds
        setTimeout(() => {
          setDeleteSuccess(false);
        }, 3000);
      } else {
        setError(response.error || 'Failed to delete teacher');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while deleting teacher');
    } finally {
      setDeleteDialogOpen(false);
      setTeacherToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setTeacherToDelete(null);
  };

  const handleRefresh = () => {
    fetchTeachers();
  };

  // Menu handlers
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, teacherId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedTeacherId(teacherId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTeacherId(null);
  };

  const handleViewDetails = () => {
    if (selectedTeacherId) {
      navigate(`/admin/teachers/view/${selectedTeacherId}`);
    }
    handleMenuClose();
  };

  const handlePrintProfile = () => {
    // Implementation for printing profile
    handleMenuClose();
  };

  const handleExportData = () => {
    // Implementation for exporting teacher data
    handleMenuClose();
  };

  if (loading && !refreshing) {
    return <Loading message="Loading teachers..." />;
  }

  return (
    <Box>
      <PageHeader 
        title="Teachers Management" 
        subtitle="Add, edit and manage teacher records"
      />
      
      {error && (
        <AlertMessage 
          type="error"
          message={error}
          open={!!error}
          onClose={() => setError(null)}
        />
      )}
      
      {deleteSuccess && (
        <AlertMessage 
          type="success"
          message="Teacher deleted successfully"
          open={deleteSuccess}
          onClose={() => setDeleteSuccess(false)}
        />
      )}

      {/* Actions Row */}
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3 
        }}
      >
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddTeacher}
          sx={{ borderRadius: 2 }}
        >
          Add Teacher
        </Button>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            sx={{ borderRadius: 2 }}
          >
            Export
          </Button>
        </Box>
      </Box>
      
      {/* Filters and Search */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              placeholder="Search by name, email, ID, or subject..."
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              size="small"
              SelectProps={{
                MenuProps: {
                  PaperProps: {
                    sx: { maxHeight: 300 }
                  }
                }
              }}
            >
              {subjects.map((subject) => (
                <MenuItem key={subject} value={subject}>
                  {subject === 'all' ? 'All Subjects' : subject}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Qualification"
              value={qualificationFilter}
              onChange={(e) => setQualificationFilter(e.target.value)}
              size="small"
              SelectProps={{
                MenuProps: {
                  PaperProps: {
                    sx: { maxHeight: 300 }
                  }
                }
              }}
            >
              {qualifications.map((qualification) => (
                <MenuItem key={qualification} value={qualification}>
                  {qualification === 'all' ? 'All Qualifications' : qualification}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} md={1} textAlign="right">
            <Tooltip title="Filter options">
              <IconButton color="primary">
                <FilterIcon />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      </Paper>
      
      {refreshing && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}
      
      {/* Teachers List */}
      <Card sx={{ overflow: 'hidden', borderRadius: 2 }}>
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <TableContainer sx={{ flexGrow: 1 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Teacher</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Contact</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Subject</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Qualification</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Experience</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Joined Date</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredTeachers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                      <Typography variant="body1" color="text.secondary">
                        No teachers found. Try a different search or add a new teacher.
                      </Typography>
                      <Button
                        variant="text"
                        color="primary"
                        onClick={handleAddTeacher}
                        sx={{ mt: 1 }}
                      >
                        Add Teacher
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTeachers
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((teacher) => (
                      <TableRow 
                        key={teacher._id} 
                        hover
                        sx={{ 
                          '&:hover': { 
                            backgroundColor: theme.palette.action.hover,
                            cursor: 'pointer' 
                          } 
                        }}
                        onClick={() => handleEditTeacher(teacher._id || '')}
                      >
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ bgcolor: theme.palette.primary.main, mr: 2 }}>
                              {teacher.fullName.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body1" fontWeight="medium">
                                {teacher.fullName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                ID: {teacher.employeeId}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" display="flex" alignItems="center" gap={0.5}>
                              <EmailIcon fontSize="small" color="action" />
                              {teacher.email}
                            </Typography>
                            <Typography variant="body2" display="flex" alignItems="center" gap={0.5}>
                              <PhoneIcon fontSize="small" color="action" />
                              {teacher.contactNumber}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={teacher.specialization || 'Not assigned'} 
                            size="small" 
                            sx={{ 
                              backgroundColor: theme.palette.primary.main + '20',
                              color: theme.palette.primary.main
                            }} 
                          />
                        </TableCell>
                        <TableCell>{teacher.qualification || 'Not specified'}</TableCell>
                        <TableCell>{teacher.experience || 0} years</TableCell>
                        <TableCell>
                          {teacher.joiningDate 
                            ? format(new Date(teacher.joiningDate), 'MMM d, yyyy')
                            : 'Not specified'
                          }
                        </TableCell>
                        <TableCell align="center" 
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <Tooltip title="Edit">
                              <IconButton 
                                size="small" 
                                color="primary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditTeacher(teacher._id || '');
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton 
                                size="small" 
                                color="error"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteClick(teacher);
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="More options">
                              <IconButton 
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMenuOpen(e, teacher._id || '');
                                }}
                              >
                                <MoreVertIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredTeachers.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Box>
      </Card>
      
      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: { width: 200, maxWidth: '100%' }
        }}
      >
        <MenuItem onClick={handleViewDetails}>
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Details</ListItemText>
        </MenuItem>
        <MenuItem onClick={handlePrintProfile}>
          <ListItemIcon>
            <PrintIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Print Profile</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleExportData}>
          <ListItemIcon>
            <DownloadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Export Data</ListItemText>
        </MenuItem>
      </Menu>
      
      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Teacher"
        message={`Are you sure you want to delete ${teacherToDelete?.fullName}? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </Box>
  );
};

export default Teachers; 