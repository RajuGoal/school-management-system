import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Card, 
  CardContent, 
  Divider, 
  Grid, 
  Typography, 
  Avatar, 
  Chip, 
  useTheme, 
  Paper,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Cake as CakeIcon,
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  AssignmentInd as AssignmentIndIcon,
  AttachMoney as AttachMoneyIcon,
  Person as PersonIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Teacher } from '../../types';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import AlertMessage from '../../components/common/AlertMessage';
import teacherService from '../../services/teacherService';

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
      id={`teacher-tabpanel-${index}`}
      aria-labelledby={`teacher-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const TeacherDetails: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    if (id) {
      fetchTeacherDetails(id);
    }
  }, [id]);

  const fetchTeacherDetails = async (teacherId: string) => {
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

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleBackToTeachers = () => {
    navigate('/admin/teachers');
  };

  const handleEditTeacher = () => {
    if (id) {
      navigate(`/admin/teachers/edit/${id}`);
    }
  };

  const handlePrintProfile = () => {
    // Implementation for printing profile
    console.log('Print profile');
  };

  const handleDownloadData = () => {
    // Implementation for downloading teacher data
    console.log('Download teacher data');
  };

  if (loading) {
    return <Loading message="Loading teacher details..." />;
  }

  if (!teacher) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBackToTeachers}
          sx={{ mb: 2 }}
        >
          Back to Teachers
        </Button>
        <AlertMessage
          type="error"
          message="Teacher not found or could not be loaded."
          open={true}
        />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBackToTeachers}
        >
          Back to Teachers
        </Button>
        <Box>
          <Tooltip title="Edit Teacher">
            <IconButton color="primary" onClick={handleEditTeacher} sx={{ mr: 1 }}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Print Profile">
            <IconButton onClick={handlePrintProfile} sx={{ mr: 1 }}>
              <PrintIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Download Data">
            <IconButton onClick={handleDownloadData}>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <PageHeader 
        title={`Teacher Profile: ${teacher.fullName}`}
        subtitle="View complete teacher information"
      />

      <Grid container spacing={3} mt={1}>
        <Grid item xs={12} md={4}>
          <Card elevation={2} sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  margin: '0 auto 16px',
                  bgcolor: theme.palette.primary.main,
                  fontSize: '3rem',
                }}
              >
                {teacher.fullName.charAt(0)}
              </Avatar>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {teacher.fullName}
              </Typography>
              <Typography variant="body1" color="textSecondary" gutterBottom>
                {teacher.specialization || 'Teacher'}
              </Typography>
              <Chip 
                label={`ID: ${teacher.employeeId}`} 
                color="primary" 
                variant="outlined" 
                sx={{ mt: 1 }} 
              />
              <Box mt={3}>
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <EmailIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Email" 
                      secondary={teacher.email || 'Not provided'} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <PhoneIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Phone" 
                      secondary={teacher.contactNumber || 'Not provided'} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <LocationIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Address" 
                      secondary={teacher.address || 'Not provided'} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <CakeIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Date of Birth" 
                      secondary={
                        teacher.dateOfBirth 
                          ? format(new Date(teacher.dateOfBirth), 'MMMM d, yyyy')
                          : 'Not provided'
                      } 
                    />
                  </ListItem>
                </List>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ borderRadius: 3 }}>
            <Tabs 
              value={tabValue} 
              onChange={handleTabChange} 
              aria-label="teacher details tabs"
              variant="scrollable"
              scrollButtons="auto"
              sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
            >
              <Tab label="Professional Info" />
              <Tab label="Classes" />
              <Tab label="Performance" />
              <Tab label="Documents" />
            </Tabs>
            
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Professional Information
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <SchoolIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Education/Qualification" 
                        secondary={teacher.qualification || 'Not provided'} 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <WorkIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Experience" 
                        secondary={`${teacher.experience} years` || 'Not provided'} 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <AssignmentIndIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Specialization" 
                        secondary={teacher.specialization || 'Not provided'} 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <PersonIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Designation" 
                        secondary={teacher.designation || 'Teacher'} 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CalendarIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Joining Date" 
                        secondary={
                          teacher.joiningDate 
                            ? format(new Date(teacher.joiningDate), 'MMMM d, yyyy')
                            : 'Not provided'
                        } 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <AttachMoneyIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Salary" 
                        secondary={`$${teacher.salary || 0}`} 
                      />
                    </ListItem>
                  </List>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Additional Information
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemText 
                        primary="Department" 
                        secondary={teacher.department || 'Not assigned'} 
                      />
                    </ListItem>
                    {teacher.languages && teacher.languages.length > 0 && (
                      <ListItem>
                        <ListItemText 
                          primary="Languages" 
                          secondary={teacher.languages.join(', ')} 
                        />
                      </ListItem>
                    )}
                    {teacher.certifications && teacher.certifications.length > 0 && (
                      <ListItem>
                        <ListItemText 
                          primary="Certifications" 
                          secondary={teacher.certifications.join(', ')} 
                        />
                      </ListItem>
                    )}
                    {teacher.professionalMemberships && teacher.professionalMemberships.length > 0 && (
                      <ListItem>
                        <ListItemText 
                          primary="Professional Memberships" 
                          secondary={teacher.professionalMemberships.join(', ')} 
                        />
                      </ListItem>
                    )}
                  </List>
                </Grid>
              </Grid>
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
              <Typography variant="h6" gutterBottom>
                Classes & Subjects
              </Typography>
              <Typography color="textSecondary">
                This section will display the classes and subjects taught by this teacher.
              </Typography>
            </TabPanel>
            
            <TabPanel value={tabValue} index={2}>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              <Typography color="textSecondary">
                This section will display the teacher's performance metrics and evaluations.
              </Typography>
            </TabPanel>
            
            <TabPanel value={tabValue} index={3}>
              <Typography variant="h6" gutterBottom>
                Documents & Files
              </Typography>
              <Typography color="textSecondary">
                This section will display the teacher's documents and uploaded files.
              </Typography>
            </TabPanel>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TeacherDetails; 