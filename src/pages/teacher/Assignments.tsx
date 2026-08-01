import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Tab,
  Tabs,
  Typography,
  useTheme,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Assignment as AssignmentIcon,
  School as SchoolIcon,
  CalendarToday as CalendarIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Define Assignment type
interface Assignment {
  _id: string;
  title: string;
  description: string;
  class: string;
  classId: string;
  dueDate: string;
  status: 'active' | 'completed';
  submissionsReceived: number;
  totalStudents: number;
}

// Define Class type
interface ClassItem {
  _id: string;
  name: string;
  subject?: string;
  grade: number;
  section: string;
}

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
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const a11yProps = (index: number) => {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
};

const TeacherAssignments: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  
  const queryParams = new URLSearchParams(location.search);
  const classIdParam = queryParams.get('class');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [filteredAssignments, setFilteredAssignments] = useState<Assignment[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>(classIdParam || '');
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

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const endpoint = selectedClass 
        ? `/assignments?class=${selectedClass}` 
        : '/assignments';
      
      const response = await api.get<any>(endpoint);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch assignments');
      }
      
      const assignmentsData = response.data && Array.isArray(response.data) 
        ? response.data 
        : (response.data && Array.isArray(response.data.data) 
          ? response.data.data 
          : []);
          
      setAssignments(assignmentsData);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching assignments:', err);
      setError(err.message || 'Failed to load assignments. Please try again.');
      setAssignments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchAssignments();
  }, [selectedClass]);

  useEffect(() => {
    let filtered = assignments;
    
    // Filter by active/completed based on tab
    if (tabValue === 0) {
      filtered = filtered.filter(assignment => assignment.status === 'active');
    } else if (tabValue === 1) {
      filtered = filtered.filter(assignment => assignment.status === 'completed');
    }
    
    setFilteredAssignments(filtered);
  }, [assignments, tabValue]);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleClassChange = (event: SelectChangeEvent) => {
    const classId = event.target.value;
    setSelectedClass(classId);
    
    // Update URL query parameter
    if (classId) {
      navigate(`/teacher/assignments?class=${classId}`);
    } else {
      navigate('/teacher/assignments');
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAssignments();
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const getSubmissionProgress = (received: number, total: number) => {
    return (received / total) * 100;
  };

  const getStatusColor = (status: string, dueDate: string) => {
    if (status === 'completed') {
      return theme.palette.success.main;
    }
    
    const today = new Date();
    const due = new Date(dueDate);
    
    if (due < today) {
      return theme.palette.error.main;
    }
    
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    
    if (due <= threeDaysFromNow) {
      return theme.palette.warning.main;
    }
    
    return theme.palette.info.main;
  };

  const getClassName = (classId: string) => {
    const classItem = classes.find(c => c._id === classId);
    return classItem ? `Grade ${classItem.grade} ${classItem.section}` : '';
  };

  if (loading && !refreshing) {
    return <Loading message="Loading assignments..." />;
  }

  return (
    <Box>
      <PageHeader
        title="Assignments"
        subtitle="Manage assignments for your classes"
        actionText="Create Assignment"
        onActionClick={() => navigate('/teacher/assignments/create')}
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

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6} lg={4}>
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
      </Grid>

      {refreshing && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <CircularProgress size={24} sx={{ mr: 1 }} />
          <Typography variant="body2" color="textSecondary">
            Refreshing assignments...
          </Typography>
        </Box>
      )}

      <Paper sx={{ mt: 3, borderRadius: 2, overflow: 'hidden', boxShadow: theme.shadows[3] }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ 
            borderBottom: 1, 
            borderColor: 'divider',
            '& .MuiTab-root': {
              minHeight: 56,
              fontWeight: 'medium'
            }
          }}
        >
          <Tab 
            label="Active Assignments" 
            icon={<AssignmentIcon />} 
            iconPosition="start"
            {...a11yProps(0)} 
          />
          <Tab 
            label="Completed Assignments" 
            icon={<AssignmentIcon />} 
            iconPosition="start"
            {...a11yProps(1)} 
          />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          {filteredAssignments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <AssignmentIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No active assignments found
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                sx={{ mt: 2 }}
                component={Link}
                to="/teacher/assignments/create"
              >
                Create New Assignment
              </Button>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {filteredAssignments.map((assignment) => (
                <Grid key={assignment._id} item xs={12} md={6} lg={4}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card
                      elevation={2}
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: 2,
                        position: 'relative',
                        transition: 'transform 0.3s, box-shadow 0.3s',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: theme.shadows[10],
                        },
                      }}
                    >
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          backgroundColor: getStatusColor(assignment.status, assignment.dueDate),
                        }}
                      />
                      <CardContent sx={{ pt: 3, pb: 0, flexGrow: 1 }}>
                        <Box display="flex" alignItems="center" mb={1}>
                          <AssignmentIcon color="primary" sx={{ mr: 1 }} />
                          <Typography variant="h6" fontWeight="bold">
                            {assignment.title}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" mb={1}>
                          <SchoolIcon fontSize="small" color="action" sx={{ mr: 1 }} />
                          <Typography variant="body2" color="text.secondary">
                            {getClassName(assignment.classId)}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" mb={2}>
                          <CalendarIcon fontSize="small" color="action" sx={{ mr: 1 }} />
                          <Typography 
                            variant="body2" 
                            color={new Date(assignment.dueDate) < new Date() ? 'error' : 'text.secondary'}
                          >
                            Due: {formatDate(assignment.dueDate)}
                          </Typography>
                        </Box>
                        <Divider sx={{ my: 1.5 }} />
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {assignment.description}
                        </Typography>
                        <Box sx={{ mb: 1 }}>
                          <Typography variant="body2" gutterBottom>
                            Submissions: {assignment.submissionsReceived}/{assignment.totalStudents}
                          </Typography>
                          <Box
                            sx={{
                              height: 6,
                              width: '100%',
                              bgcolor: theme.palette.grey[200],
                              borderRadius: 3,
                              position: 'relative',
                              overflow: 'hidden',
                            }}
                          >
                            <Box
                              sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                height: '100%',
                                width: `${getSubmissionProgress(
                                  assignment.submissionsReceived,
                                  assignment.totalStudents
                                )}%`,
                                bgcolor: theme.palette.primary.main,
                                borderRadius: 3,
                              }}
                            />
                          </Box>
                        </Box>
                      </CardContent>
                      <CardActions sx={{ p: 2, pt: 0 }}>
                        <Button
                          size="small"
                          component={Link}
                          to={`/teacher/assignments/${assignment._id}`}
                        >
                          View Details
                        </Button>
                        <Button
                          size="small"
                          component={Link}
                          to={`/teacher/assignments/${assignment._id}/submissions`}
                        >
                          Submissions
                        </Button>
                        <Box sx={{ ml: 'auto' }}>
                          <IconButton
                            size="small"
                            color="primary"
                            component={Link}
                            to={`/teacher/assignments/${assignment._id}/edit`}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </CardActions>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {filteredAssignments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <AssignmentIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No completed assignments found
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {filteredAssignments.map((assignment) => (
                <Grid key={assignment._id} item xs={12} md={6} lg={4}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card
                      elevation={2}
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: 2,
                        opacity: 0.8,
                      }}
                    >
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box display="flex" alignItems="center" mb={1}>
                          <AssignmentIcon color="success" sx={{ mr: 1 }} />
                          <Typography variant="h6">
                            {assignment.title}
                          </Typography>
                        </Box>
                        <Chip 
                          label="Completed" 
                          color="success" 
                          size="small" 
                          sx={{ mb: 1 }} 
                        />
                        <Box display="flex" alignItems="center" mb={1}>
                          <SchoolIcon fontSize="small" color="action" sx={{ mr: 1 }} />
                          <Typography variant="body2" color="text.secondary">
                            {getClassName(assignment.classId)}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" mb={2}>
                          <CalendarIcon fontSize="small" color="action" sx={{ mr: 1 }} />
                          <Typography variant="body2" color="text.secondary">
                            Due: {formatDate(assignment.dueDate)}
                          </Typography>
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {assignment.description}
                        </Typography>
                        <Typography variant="body2" fontWeight="medium">
                          Submissions: {assignment.submissionsReceived}/{assignment.totalStudents}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <Button
                          size="small"
                          component={Link}
                          to={`/teacher/assignments/${assignment._id}/submissions`}
                        >
                          View Submissions
                        </Button>
                      </CardActions>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default TeacherAssignments; 