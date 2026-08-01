import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  Divider,
  Grid,
  Typography,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemText,
  TextField,
  MenuItem,
  Alert
} from '@mui/material';
import {
  Person as PersonIcon,
  School as SchoolIcon,
  EventNote as EventNoteIcon,
  Payment as PaymentIcon,
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';

// Mock student data
const mockStudent = {
  id: 1,
  name: 'Olivia Johnson',
  rollNumber: '101',
  gender: 'Female',
  dateOfBirth: '2005-06-12',
  joinDate: '2020-09-01',
  grade: 'Grade 10-A',
  address: '123 Elm Street, Springfield',
  email: 'olivia.johnson@example.com',
  phone: '(555) 123-4567',
  parentName: 'Robert & Sarah Johnson',
  parentPhone: '(555) 987-6543',
  parentEmail: 'johnson.parents@example.com',
  bloodGroup: 'O+',
  medicalConditions: 'Mild asthma',
  emergencyContact: 'Sarah Johnson (Mother) - (555) 987-6543',
  subjects: [
    { id: 1, name: 'Mathematics', grade: 'A', teacher: 'John Smith' },
    { id: 2, name: 'Physics', grade: 'B+', teacher: 'Emily Johnson' },
    { id: 3, name: 'Chemistry', grade: 'A-', teacher: 'Robert Williams' },
    { id: 4, name: 'English', grade: 'A', teacher: 'Michael Brown' },
    { id: 5, name: 'History', grade: 'B', teacher: 'Jessica Wilson' }
  ],
  attendance: {
    present: 42,
    absent: 3,
    late: 2,
    percentage: 93
  },
  fees: [
    { id: 1, type: 'Tuition Fee', amount: 5000, status: 'Paid', date: '2023-01-15' },
    { id: 2, type: 'Laboratory Fee', amount: 500, status: 'Paid', date: '2023-01-15' },
    { id: 3, type: 'Library Fee', amount: 300, status: 'Paid', date: '2023-01-15' },
    { id: 4, type: 'Sports Fee', amount: 400, status: 'Unpaid', dueDate: '2023-07-15' }
  ]
};

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`student-tabpanel-${index}`}
      aria-labelledby={`student-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const StudentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [student, setStudent] = useState<any>(null);
  const [tabValue, setTabValue] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Determine if we're in edit or view mode
  const isEditMode = window.location.pathname.includes('/edit/');
  
  // Function to fetch real student data
  const fetchStudentData = async () => {
    try {
      setLoading(true);
      console.log(`Fetching student with ID: ${id}`);
      
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        throw new Error('Authentication required');
      }

      // API URL with fallback
      const apiUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/students/${id}`;
      console.log(`Fetching from: ${apiUrl}`);
      
      // Make the API request
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Log the response status
      console.log(`API response status: ${response.status}`);
      
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      
      // Parse the response
      const data = await response.json();
      console.log('Student data received:', data);
      
      if (data.success && data.data) {
        setStudent(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch student data');
      }
    } catch (error) {
      console.error('Error fetching student:', error);
      // Only use mock data in development
      if (import.meta.env.DEV) {
        console.log('Using mock data as fallback');
        setStudent(mockStudent);
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Function to save student data
  const saveStudentData = async () => {
    try {
      setSaving(true);
      setErrorMessage(null);
      
      // Check for required fields
      if (!student.name) {
        setErrorMessage('Student name is required');
        setSaving(false);
        return;
      }
      
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        setErrorMessage('Authentication required');
        setSaving(false);
        return;
      }
      
      // API URL with fallback
      const apiUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/students/${id}`;
      console.log(`Updating student at: ${apiUrl}`);
      console.log('Data to send:', student);
      
      // Make the API request
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(student)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Update response:', data);
      
      if (data.success) {
        setSuccessMessage('Student updated successfully');
        // Navigate back to view mode after successful save
        setTimeout(() => {
          navigate(`/admin/students/view/${id}`);
        }, 1500);
      } else {
        throw new Error(data.message || 'Failed to update student');
      }
    } catch (error) {
      console.error('Error updating student:', error);
      setErrorMessage(error instanceof Error ? error.message : 'An error occurred while updating');
    } finally {
      setSaving(false);
    }
  };
  
  // Fetch student data when component mounts
  useEffect(() => {
    if (id) {
      fetchStudentData();
    }
  }, [id]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  if (loading) {
    return <Loading message="Loading student data..." />;
  }

  if (!student) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h5" color="error" gutterBottom>
          Student not found
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => navigate('/admin/students')}
          sx={{ mt: 2 }}
        >
          Back to Students
        </Button>
      </Box>
    );
  }

  // Ensure the dates are properly formatted
  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (e) {
      return dateString || 'N/A';
    }
  };

  return (
    <Box>
      {/* Show success message if present */}
      {successMessage && (
        <Alert 
          severity="success" 
          sx={{ mb: 2 }}
          onClose={() => setSuccessMessage(null)}
        >
          {successMessage}
        </Alert>
      )}
      
      {/* Show error message if present */}
      {errorMessage && (
        <Alert 
          severity="error" 
          sx={{ mb: 2 }}
          onClose={() => setErrorMessage(null)}
        >
          {errorMessage}
        </Alert>
      )}
      
      <Box mb={3} display="flex" justifyContent="space-between" alignItems="center">
        <PageHeader
          title={isEditMode ? "Edit Student" : "Student Details"}
          subtitle={isEditMode 
            ? `Editing information for ${student.name}` 
            : `Viewing information for ${student.name}`}
        />
        <Box>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/admin/students')}
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          {!isEditMode && (
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              color="primary"
              onClick={() => navigate(`/admin/students/edit/${id}`)}
            >
              Edit Student
            </Button>
          )}
          {isEditMode && (
            <Button
              variant="contained"
              color="primary"
              onClick={saveStudentData}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          )}
        </Box>
      </Box>

      <Card sx={{ mb: 4, borderRadius: 2, overflow: 'hidden' }}>
        <Box p={3} sx={{ backgroundColor: 'primary.main', color: 'white' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={3}>
              <Avatar
                sx={{ 
                  width: 100, 
                  height: 100,
                  border: '4px solid white',
                  backgroundColor: 'secondary.main',
                  fontSize: '2rem'
                }}
              >
                {student.name ? student.name.charAt(0) : 'S'}
              </Avatar>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="h5" fontWeight="bold">{student.name || 'Student Name'}</Typography>
              <Box display="flex" alignItems="center" mt={1}>
                <Chip 
                  label={`Roll No: ${student.rollNumber || 'N/A'}`} 
                  size="small" 
                  sx={{ mr: 1, backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                />
                <Chip 
                  label={student.grade || 'Grade N/A'} 
                  size="small" 
                  sx={{ mr: 1, backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                />
              </Box>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Box textAlign="right">
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Join Date: {formatDate(student.joinDate)}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Student ID: {student._id || student.id || 'N/A'}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="student details tabs"
            sx={{
              '& .MuiTab-root': {
                minHeight: 64,
                textTransform: 'none',
                fontSize: '0.9rem',
              }
            }}
          >
            <Tab icon={<PersonIcon />} label="Personal Info" iconPosition="start" />
            <Tab icon={<SchoolIcon />} label="Academic Info" iconPosition="start" />
            <Tab icon={<EventNoteIcon />} label="Attendance" iconPosition="start" />
            <Tab icon={<PaymentIcon />} label="Fees" iconPosition="start" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {isEditMode ? (
                // Edit mode - show form fields
                <Box component="form" sx={{ mt: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Full Name"
                        name="name"
                        value={student.name || ''}
                        onChange={(e) => setStudent({...student, name: e.target.value})}
                        required
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Date of Birth"
                        name="dateOfBirth"
                        type="date"
                        value={student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : ''}
                        onChange={(e) => setStudent({...student, dateOfBirth: e.target.value})}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        select
                        label="Gender"
                        name="gender"
                        value={student.gender || ''}
                        onChange={(e) => setStudent({...student, gender: e.target.value})}
                      >
                        <MenuItem value="Male">Male</MenuItem>
                        <MenuItem value="Female">Female</MenuItem>
                        <MenuItem value="Other">Other</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        select
                        label="Blood Group"
                        name="bloodGroup"
                        value={student.bloodGroup || ''}
                        onChange={(e) => setStudent({...student, bloodGroup: e.target.value})}
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                          <MenuItem key={group} value={group}>{group}</MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  </Grid>
                </Box>
              ) : (
                // View mode - show list
                <List>
                  <ListItem>
                    <ListItemText 
                      primary="Full Name" 
                      secondary={student.name || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Date of Birth" 
                      secondary={formatDate(student.dateOfBirth)}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Gender" 
                      secondary={student.gender || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Blood Group" 
                      secondary={student.bloodGroup || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Medical Conditions" 
                      secondary={student.medicalConditions || 'None'}
                    />
                  </ListItem>
                </List>
              )}
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Contact Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {isEditMode ? (
                // Edit mode - show form fields
                <Box component="form" sx={{ mt: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Email"
                        name="email"
                        type="email"
                        value={student.email || ''}
                        onChange={(e) => setStudent({...student, email: e.target.value})}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Phone Number"
                        name="phone"
                        value={student.phone || student.contactNumber || ''}
                        onChange={(e) => setStudent({...student, phone: e.target.value})}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Address"
                        name="address"
                        multiline
                        rows={3}
                        value={student.address || ''}
                        onChange={(e) => setStudent({...student, address: e.target.value})}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Parent/Guardian Name"
                        name="parentName"
                        value={student.parentName || ''}
                        onChange={(e) => setStudent({...student, parentName: e.target.value})}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Parent Phone"
                        name="parentPhone"
                        value={student.parentPhone || ''}
                        onChange={(e) => setStudent({...student, parentPhone: e.target.value})}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Parent Email"
                        name="parentEmail"
                        type="email"
                        value={student.parentEmail || ''}
                        onChange={(e) => setStudent({...student, parentEmail: e.target.value})}
                      />
                    </Grid>
                  </Grid>
                </Box>
              ) : (
                // View mode - show list
                <List>
                  <ListItem>
                    <ListItemText 
                      primary="Email" 
                      secondary={student.email || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Phone" 
                      secondary={student.phone || student.contactNumber || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Address" 
                      secondary={student.address || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Parents/Guardian" 
                      secondary={student.parentName || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Parent Contact" 
                      secondary={student.parentPhone ? `${student.parentPhone}${student.parentEmail ? ' / ' + student.parentEmail : ''}` : 'N/A'}
                    />
                  </ListItem>
                </List>
              )}
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            {isEditMode ? "Edit Academic Details" : "Enrolled Subjects"}
          </Typography>
          <Divider sx={{ mb: 3 }} />
          
          {isEditMode ? (
            // Edit mode - Academic details form
            <Box component="form" sx={{ mt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Roll Number"
                    name="rollNumber"
                    value={student.rollNumber || ''}
                    onChange={(e) => setStudent({...student, rollNumber: e.target.value})}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Grade/Class"
                    name="grade"
                    value={student.grade || ''}
                    onChange={(e) => setStudent({...student, grade: e.target.value})}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Joining Date"
                    name="joinDate"
                    type="date"
                    value={student.joinDate ? new Date(student.joinDate).toISOString().split('T')[0] : ''}
                    onChange={(e) => setStudent({...student, joinDate: e.target.value})}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Emergency Contact"
                    name="emergencyContact"
                    value={student.emergencyContact || ''}
                    onChange={(e) => setStudent({...student, emergencyContact: e.target.value})}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
                    Additional Notes
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    placeholder="Add any academic notes or comments here"
                    name="notes"
                    value={student.notes || ''}
                    onChange={(e) => setStudent({...student, notes: e.target.value})}
                  />
                </Grid>
              </Grid>
            </Box>
          ) : (
            // View mode - Subjects table
            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead sx={{ bgcolor: 'rgba(0, 0, 0, 0.04)' }}>
                  <TableRow>
                    <TableCell>Subject</TableCell>
                    <TableCell>Teacher</TableCell>
                    <TableCell align="center">Grade</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {student.subjects && student.subjects.length > 0 ? (
                    student.subjects.map((subject: any) => (
                      <TableRow key={subject.id} hover>
                        <TableCell>{subject.name}</TableCell>
                        <TableCell>{subject.teacher}</TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={subject.grade} 
                            size="small" 
                            color={
                              subject.grade?.startsWith('A') ? 'success' :
                              subject.grade?.startsWith('B') ? 'primary' :
                              subject.grade?.startsWith('C') ? 'warning' : 'error'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} align="center">
                        <Typography variant="body2" color="textSecondary">
                          No subjects data available
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={5}>
              <Card sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  Attendance Summary
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                {student.attendance ? (
                  <>
                    <Box display="flex" justifyContent="space-around" mb={3}>
                      <Box>
                        <Typography variant="h4" color="success.main">{student.attendance.present || 0}</Typography>
                        <Typography variant="body2" color="textSecondary">Present</Typography>
                      </Box>
                      <Box>
                        <Typography variant="h4" color="error.main">{student.attendance.absent || 0}</Typography>
                        <Typography variant="body2" color="textSecondary">Absent</Typography>
                      </Box>
                      <Box>
                        <Typography variant="h4" color="warning.main">{student.attendance.late || 0}</Typography>
                        <Typography variant="body2" color="textSecondary">Late</Typography>
                      </Box>
                    </Box>
                    
                    <Box mt={3} p={2} bgcolor="background.default" borderRadius={2}>
                      <Typography variant="h3" fontWeight="bold" color={
                        student.attendance.percentage >= 90 ? 'success.main' :
                        student.attendance.percentage >= 75 ? 'primary.main' :
                        student.attendance.percentage >= 60 ? 'warning.main' : 'error.main'
                      }>
                        {student.attendance.percentage || 0}%
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Attendance Rate
                      </Typography>
                    </Box>
                  </>
                ) : (
                  <Typography variant="body1" color="textSecondary" py={4}>
                    No attendance data available
                  </Typography>
                )}
              </Card>
            </Grid>
            
            <Grid item xs={12} md={7}>
              <Typography variant="h6" gutterBottom>
                Recent Attendance
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Typography variant="body1" color="textSecondary" textAlign="center" py={4}>
                Detailed attendance history chart would be displayed here...
              </Typography>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom>
            Fee Details
          </Typography>
          <Divider sx={{ mb: 3 }} />
          
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead sx={{ bgcolor: 'rgba(0, 0, 0, 0.04)' }}>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {student.fees && student.fees.length > 0 ? (
                  <>
                    {student.fees.map((fee: any) => (
                      <TableRow key={fee.id} hover>
                        <TableCell>{fee.type}</TableCell>
                        <TableCell align="right">${fee.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Chip 
                            label={fee.status} 
                            size="small" 
                            color={fee.status === 'Paid' ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>
                          {fee.date ? 
                            `Paid on ${new Date(fee.date).toLocaleDateString()}` : 
                            fee.dueDate ? `Due by ${new Date(fee.dueDate).toLocaleDateString()}` : 'N/A'
                          }
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={1} sx={{ fontWeight: 'bold' }}>Total</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                        ${student.fees.reduce((sum: number, fee: any) => sum + fee.amount, 0).toFixed(2)}
                      </TableCell>
                      <TableCell colSpan={2}></TableCell>
                    </TableRow>
                  </>
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <Typography variant="body2" color="textSecondary">
                        No fee data available
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Card>
    </Box>
  );
};

export default StudentDetails; 