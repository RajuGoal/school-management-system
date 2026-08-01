// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Typography,
  Alert,
  useTheme,
  IconButton,
  Tooltip,
  Container,
  Avatar,
} from '@mui/material';
import {
  School as SchoolIcon,
  Assignment as AssignmentIcon,
  CalendarToday as CalendarIcon,
  Notifications as NotificationsIcon,
  AccountBalance as AccountBalanceIcon,
  Book as BookIcon,
  Grade as GradeIcon,
  Refresh as RefreshIcon,
  Event as EventIcon,
  Timeline as TimelineIcon,
  WavingHand as WavingHandIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';
import { format } from 'date-fns';
import { alpha } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';

// Define types
interface StudentInfo {
  _id: string;
  name: string;
  rollNumber: string;
  grade: string;
  email: string;
  attendance: {
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };
}

interface ClassItem {
  _id: string;
  name: string;
  grade: number;
  section: string;
  subjects: SubjectItem[];
  schedule?: {
    day: string;
    startTime: string;
    endTime: string;
  }[];
}

interface SubjectItem {
  _id: string;
  name: string;
  teacher: string;
}

interface AssignmentItem {
  _id: string;
  title: string;
  description: string;
  class: {
    _id: string;
    name: string;
  };
  subject: {
    _id: string;
    name: string;
  };
  dueDate: string;
  status: string;
}

interface Event {
  title: string;
  date: string;
  type: 'exam' | 'holiday' | 'event';
}

const StudentDashboard: React.FC = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);

  // Get current time of day for greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      // In a real app, these would be parallel requests
      // Fetch student profile data
      const profileResponse = await api.get<StudentInfo>('/students/profile');
      if (!profileResponse.success) {
        throw new Error(profileResponse.error || 'Failed to fetch student profile');
      }
      
      // Fetch classes data
      const classesResponse = await api.get<ClassItem[]>('/classes');
      if (!classesResponse.success) {
        throw new Error(classesResponse.error || 'Failed to fetch classes');
      }
      
      // Fetch assignments data
      const assignmentsResponse = await api.get<AssignmentItem[]>('/assignments/student');
      if (!assignmentsResponse.success) {
        throw new Error(assignmentsResponse.error || 'Failed to fetch assignments');
      }
      
      // Set the data in state
      setStudentInfo(profileResponse.data as StudentInfo);
      setClasses(classesResponse.data as ClassItem[]);
      setAssignments(assignmentsResponse.data as AssignmentItem[]);
      
      // Mock upcoming events data (in a real app would be fetched from server)
      setUpcomingEvents([
        { title: 'Math Quiz', date: '2023-11-15', type: 'exam' },
        { title: 'Science Project Due', date: '2023-11-18', type: 'event' },
        { title: 'Thanksgiving Break', date: '2023-11-23', type: 'holiday' },
        { title: 'End of Term Exams', date: '2023-12-10', type: 'exam' },
      ]);
      
      setError(null);
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // Helper to format dates
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd, yyyy');
  };

  // Get day of week
  const getDayOfWeek = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();
    return days[today.getDay()];
  };

  // Check if class is scheduled for today
  const isClassToday = (classItem: ClassItem) => {
    const today = getDayOfWeek();
    return classItem.schedule?.some(s => s.day === today) || false;
  };

  // Get count of pending assignments
  const getPendingAssignmentsCount = () => {
    return assignments.filter(a => a.status === 'pending' || a.status === 'assigned').length;
  };

  if (loading && !refreshing) {
    return <Loading message="Loading dashboard..." />;
  }

  return (
    <Box sx={{ minHeight: '100vh', pb: 4 }}>
      {/* Dashboard Cover/Hero Section - Full Screen */}
      <Box
        sx={{
          position: 'relative',
          height: '100vh',
          mb: 6,
          mt: -3,
          mx: {
            xs: -3,
            sm: -3,
            md: -4,
            lg: -4
          },
          overflow: 'hidden',
          backgroundImage: 'url(https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2940&auto=format&fit=crop)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          width: '100%',
          borderRadius: { xs: 0, sm: '0 0 24px 24px' },
          boxShadow: theme.shadows[4],
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: `linear-gradient(to bottom, ${alpha(theme.palette.primary.dark, 0.85)}, ${alpha(theme.palette.background.default, 0.95)})`,
            zIndex: 1,
          },
        }}
      >
        <Container 
          maxWidth="lg" 
          sx={{ 
            height: '100%', 
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            py: { xs: 4, sm: 5, md: 6 }
          }}
        >
          <Box 
            sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'center', 
              gap: { xs: 3, sm: 4, md: 5 },
              textAlign: { xs: 'center', md: 'left' },
              width: '100%',
              maxWidth: 1200,
            }}
          >
            <Avatar
              src={user?.profileImage}
              alt={studentInfo?.name || user?.name}
              sx={{
                width: { xs: 120, sm: 140, md: 160 },
                height: { xs: 120, sm: 140, md: 160 },
                border: `4px solid ${alpha(theme.palette.background.paper, 0.7)}`,
                boxShadow: theme.shadows[4],
                transition: 'transform 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.05)',
                  border: `4px solid ${alpha(theme.palette.primary.main, 0.5)}`,
                }
              }}
            >
              {(studentInfo?.name || user?.name || 'S')[0].toUpperCase()}
            </Avatar>
            
            <Box sx={{ 
              maxWidth: { xs: '100%', md: '60%' },
            }}>
              <Typography 
                variant="h3" 
                color="white" 
                fontWeight="bold"
                sx={{ 
                  textShadow: '1px 1px 3px rgba(0,0,0,0.3)',
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                  lineHeight: 1.2,
                  mb: 2
                }}
              >
                {getGreeting()}, {studentInfo?.name || user?.name || 'Student'} <WavingHandIcon sx={{ mb: -0.5, fontSize: 'inherit' }} />
              </Typography>
              
              <Typography 
                variant="h6" 
                color="white" 
                sx={{ 
                  textShadow: '1px 1px 2px rgba(0,0,0,0.2)',
                  opacity: 0.9,
                  mb: 3,
                  maxWidth: 600,
                  fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                }}
              >
                Welcome to your student dashboard. Track your academic progress, view assignments and access learning materials.
              </Typography>
              
              <Box sx={{ 
                display: 'flex', 
                gap: 1.5, 
                mt: 3,
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', md: 'flex-start' }
              }}>
                <Chip 
                  label={`Grade ${studentInfo?.grade || '10'}`} 
                  size="medium"
                  color="primary"
                  sx={{ 
                    bgcolor: alpha(theme.palette.primary.main, 0.8),
                    color: 'white',
                    fontWeight: 'medium',
                    height: 32,
                    '& .MuiChip-label': {
                      px: 1.5
                    }
                  }} 
                />
                <Chip 
                  label={`Roll #${studentInfo?.rollNumber || 'S12345'}`} 
                  size="medium"
                  sx={{ 
                    bgcolor: alpha(theme.palette.secondary.main, 0.8),
                    color: 'white',
                    fontWeight: 'medium',
                    height: 32,
                    '& .MuiChip-label': {
                      px: 1.5
                    }
                  }} 
                />
                <Chip 
                  label={studentInfo?.email || user?.email || 'student@example.com'} 
                  size="medium"
                  sx={{ 
                    bgcolor: alpha(theme.palette.success.main, 0.8),
                    color: 'white',
                    fontWeight: 'medium',
                    height: 32,
                    '& .MuiChip-label': {
                      px: 1.5
                    }
                  }} 
                />
              </Box>
              
              {studentInfo?.attendance && (
                <Box 
                  sx={{ 
                    mt: 3, 
                    display: 'flex', 
                    alignItems: 'center',
                    justifyContent: { xs: 'center', md: 'flex-start' },
                    width: '100%',
                    maxWidth: 400
                  }}
                >
                  <Typography 
                    variant="body1" 
                    color="white" 
                    sx={{ opacity: 0.9, mr: 1.5, fontWeight: 'medium', fontSize: { xs: '1rem', md: '1.1rem' } }}
                  >
                    Attendance:
                  </Typography>
                  <Box sx={{ flexGrow: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={studentInfo.attendance.percentage}
                      sx={{ 
                        height: 10, 
                        borderRadius: 5,
                        bgcolor: alpha('#ffffff', 0.2),
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: studentInfo.attendance.percentage > 90 
                            ? theme.palette.success.main
                            : studentInfo.attendance.percentage > 75
                              ? theme.palette.info.main
                              : theme.palette.error.main
                        }
                      }}
                    />
                  </Box>
                  <Typography 
                    variant="body1" 
                    color="white" 
                    sx={{ ml: 1.5, fontWeight: 'bold', opacity: 0.9, fontSize: { xs: '1rem', md: '1.1rem' } }}
                  >
                    {studentInfo.attendance.percentage}%
                  </Typography>
                </Box>
              )}
            </Box>
            
            <Box 
              sx={{ 
                ml: { xs: 0, md: 'auto' },
                mt: { xs: 4, md: 0 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: { xs: 'center', md: 'flex-end' },
                gap: 2.5
              }}
            >
              <Button
                variant="contained"
                component={Link}
                to="/student/profile"
                sx={{
                  textTransform: 'none',
                  fontWeight: 'bold',
                  px: 4,
                  py: 1.2,
                  borderRadius: 3,
                  fontSize: '1rem',
                  bgcolor: alpha(theme.palette.background.paper, 0.2),
                  backdropFilter: 'blur(10px)',
                  color: 'white',
                  border: `1px solid ${alpha('#ffffff', 0.3)}`,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.background.paper, 0.3),
                  }
                }}
                startIcon={<PersonIcon />}
              >
                My Profile
              </Button>
              
              <Button
                onClick={handleRefresh}
                sx={{
                  textTransform: 'none',
                  fontWeight: 'medium',
                  py: 1,
                  px: 3,
                  borderRadius: 3,
                  bgcolor: alpha(theme.palette.common.white, 0.1),
                  color: theme.palette.common.white,
                  border: `1px solid ${alpha(theme.palette.common.white, 0.2)}`,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.common.white, 0.2),
                  },
                  fontSize: '0.9rem'
                }}
                startIcon={<RefreshIcon />}
                size="medium"
              >
                Refresh Data
              </Button>
              
              <Typography 
                variant="subtitle1" 
                color="white" 
                sx={{ 
                  opacity: 0.8, 
                  mt: 1,
                  borderRadius: 2,
                  px: 2,
                  py: 0.5,
                  bgcolor: alpha('#000000', 0.2)
                }}
              >
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </Typography>
            </Box>
          </Box>

          <Button
            variant="outlined"
            color="inherit"
            sx={{
              position: 'absolute',
              bottom: { xs: 20, md: 30 },
              borderRadius: 10,
              borderColor: 'rgba(255,255,255,0.3)',
              color: 'white',
              textTransform: 'none',
              px: 3,
              '&:hover': {
                borderColor: 'rgba(255,255,255,0.5)',
                bgcolor: 'rgba(255,255,255,0.1)'
              }
            }}
            onClick={() => {
              document.getElementById('dashboard-content')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            View Dashboard <Box component="span" sx={{ ml: 1, animation: 'bounce 1s infinite', display: 'inline-block' }}>↓</Box>
          </Button>
        </Container>
      </Box>

      <Box id="dashboard-content">
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={handleRefresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      
      {refreshing && (
        <LinearProgress sx={{ mb: 3 }} />
      )}
      
      {/* Student Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card 
              elevation={2}
              sx={{ 
                borderRadius: 2,
                height: '100%',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <AssignmentIcon 
                    sx={{ 
                      fontSize: 40, 
                      color: theme.palette.primary.main,
                      p: 1,
                      backgroundColor: theme.palette.primary.light + '20',
                      borderRadius: 2,
                      mr: 2
                    }} 
                  />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                        Assignments
                      </Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {getPendingAssignmentsCount()}
                    </Typography>
                  </Box>
                </Box>
                  <Typography variant="caption" color="text.secondary">
                    Pending assignments
                  </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card 
              elevation={2}
              sx={{ 
                borderRadius: 2,
                height: '100%',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <CalendarIcon 
                    sx={{ 
                      fontSize: 40, 
                      color: theme.palette.secondary.main,
                      p: 1,
                      backgroundColor: theme.palette.secondary.light + '20',
                      borderRadius: 2,
                      mr: 2
                    }} 
                  />
                  <Box>
                    <Typography variant="h4" fontWeight="bold" color="text.primary">
                      {studentInfo?.attendance?.percentage || 0}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Attendance Rate
                    </Typography>
                  </Box>
                </Box>
                <Button 
                  fullWidth 
                  variant="outlined" 
                  size="small"
                  component={Link}
                  to="/student/attendance"
                  color="secondary"
                >
                  View Attendance
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card 
              elevation={2}
              sx={{ 
                borderRadius: 2,
                height: '100%',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <BookIcon 
                    sx={{ 
                      fontSize: 40, 
                      color: theme.palette.success.main,
                      p: 1,
                      backgroundColor: theme.palette.success.light + '20',
                      borderRadius: 2,
                      mr: 2
                    }} 
                  />
                  <Box>
                    <Typography variant="h4" fontWeight="bold" color="text.primary">
                      {classes.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Enrolled Classes
                    </Typography>
                  </Box>
                </Box>
                <Button 
                  fullWidth 
                  variant="outlined" 
                  size="small"
                  component={Link}
                  to="/student/classes"
                  color="success"
                >
                  View Classes
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card 
              elevation={2}
              sx={{ 
                borderRadius: 2,
                height: '100%',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-5px)',
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <GradeIcon 
                    sx={{ 
                      fontSize: 40, 
                      color: theme.palette.warning.main,
                      p: 1,
                      backgroundColor: theme.palette.warning.light + '20',
                      borderRadius: 2,
                      mr: 2
                    }} 
                  />
                  <Box>
                    <Typography variant="h4" fontWeight="bold" color="text.primary">
                      3.8
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Current GPA
                    </Typography>
                  </Box>
                </Box>
                <Button 
                  fullWidth 
                  variant="outlined" 
                  size="small"
                  component={Link}
                  to="/student/grades"
                  color="warning"
                >
                  View Grades
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
      
      {/* Main Dashboard Content */}
      <Grid container spacing={3}>
        {/* Classes */}
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                height: '100%'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="medium">
                  <SchoolIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  My Classes
                </Typography>
                <Box>
                  <Chip 
                    icon={<CalendarIcon />}
                    label={`Today: ${getDayOfWeek()}`}
                    color="primary"
                    variant="outlined"
                    size="small"
                  />
                </Box>
              </Box>
              
              <Divider sx={{ mb: 2 }} />
              
              {classes.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <SchoolIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    You are not enrolled in any classes.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {classes.map((classItem) => (
                    <Card 
                      key={classItem._id}
                      variant="outlined"
                      sx={{ 
                        p: 2,
                        borderRadius: 2,
                        borderLeft: isClassToday(classItem) ? `4px solid ${theme.palette.primary.main}` : undefined,
                        backgroundColor: isClassToday(classItem) ? theme.palette.primary.light + '10' : undefined,
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {classItem.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Grade {classItem.grade} - Section {classItem.section}
                          </Typography>
                        </Box>
                        {isClassToday(classItem) && (
                          <Chip 
                            size="small" 
                            label="Today" 
                            color="primary" 
                          />
                        )}
                      </Box>
                      
                      {classItem.subjects && classItem.subjects.length > 0 && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Subjects:
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                            {classItem.subjects.map((subject) => (
                              <Chip 
                                key={subject._id}
                                label={subject.name}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        </Box>
                      )}
                    </Card>
                  ))}
                </Stack>
              )}
              
              <Box sx={{ mt: 2, textAlign: 'right' }}>
                <Button 
                  component={Link}
                  to="/student/classes"
                  endIcon={<SchoolIcon />}
                >
                  View All Classes
                </Button>
              </Box>
            </Paper>
          </motion.div>
        </Grid>
        
        {/* Upcoming Events */}
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                height: '100%'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="medium">
                  <EventIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Upcoming Events
                </Typography>
                <Tooltip title="Refresh">
                  <IconButton size="small" onClick={handleRefresh} disabled={refreshing}>
                    <RefreshIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              
              <Divider sx={{ mb: 2 }} />
              
              {upcomingEvents.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <EventIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    No upcoming events.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {upcomingEvents.map((event, index) => (
                    <Card 
                      key={index}
                      variant="outlined"
                      sx={{ 
                        p: 2,
                        borderRadius: 2,
                        borderLeft: `4px solid ${
                          event.type === 'exam' 
                            ? theme.palette.error.main 
                            : event.type === 'holiday' 
                              ? theme.palette.success.main 
                              : theme.palette.info.main
                        }`,
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {event.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(event.date)}
                          </Typography>
                        </Box>
                        <Chip 
                          size="small" 
                          label={event.type.charAt(0).toUpperCase() + event.type.slice(1)} 
                          color={
                            event.type === 'exam' 
                              ? 'error' 
                              : event.type === 'holiday' 
                                ? 'success' 
                                : 'info'
                          }
                          variant="outlined"
                        />
                      </Box>
                    </Card>
                  ))}
                </Stack>
              )}
            </Paper>
          </motion.div>
        </Grid>
        
        {/* Recent Assignments */}
        <Grid item xs={12}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.6 }}
          >
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="medium">
                  <AssignmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Recent Assignments
                </Typography>
              </Box>
              
              <Divider sx={{ mb: 2 }} />
              
              {assignments.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AssignmentIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    No assignments found.
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {assignments.slice(0, 3).map((assignment) => (
                    <Grid item xs={12} md={4} key={assignment._id}>
                      <Card 
                        variant="outlined"
                        sx={{ 
                          height: '100%',
                          borderRadius: 2,
                          transition: 'transform 0.2s',
                          '&:hover': {
                            transform: 'translateY(-5px)',
                          },
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {assignment.title}
                            </Typography>
                            <Chip 
                              size="small" 
                              label={assignment.status} 
                              color={
                                assignment.status === 'submitted' 
                                  ? 'success' 
                                  : assignment.status === 'late' 
                                    ? 'warning' 
                                    : 'primary'
                              }
                            />
                          </Box>
                          
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                              mb: 2,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                            }}
                          >
                            {assignment.description}
                          </Typography>
                          
                          <Divider sx={{ my: 1 }} />
                          
                          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              Subject: {assignment.subject?.name || 'N/A'}
                            </Typography>
                            <Box sx={{ flexGrow: 1 }} />
                            <Chip 
                              size="small" 
                              label={`Due: ${formatDate(assignment.dueDate)}`} 
                              variant="outlined"
                            />
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
              
              <Box sx={{ mt: 2, textAlign: 'right' }}>
                <Button 
                  component={Link}
                  to="/student/assignments"
                  endIcon={<AssignmentIcon />}
                >
                  View All Assignments
                </Button>
              </Box>
            </Paper>
          </motion.div>
        </Grid>
      </Grid>
      </Box>
    </Box>
  );
};

export default StudentDashboard; 