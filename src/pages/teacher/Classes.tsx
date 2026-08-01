// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Divider,
  Grid,
  Paper,
  Tab,
  Tabs,
  Typography,
  useTheme,
  Alert,
  Chip,
  Skeleton,
  Stack,
  IconButton,
  Tooltip,
  Fade,
  LinearProgress,
} from '@mui/material';
import {
  People as PeopleIcon,
  EventNote as EventNoteIcon,
  Assignment as AssignmentIcon,
  Refresh as RefreshIcon,
  CalendarToday as CalendarIcon,
  Room as RoomIcon,
  Group as GroupIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Define ClassItem type
interface ClassItem {
  _id: string;
  name: string;
  subject?: string;
  grade: number;
  section: string;
  classTeacher: string;
  maxStudents: number;
  currentStudents: number;
  room: string;
  schedule?: {
    day: string;
    startTime: string;
    endTime: string;
  }[];
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      sx={{ p: { xs: 2, sm: 3 } }}
      {...other}
    >
      {value === index && <>{children}</>}
    </Box>
  );
};

const a11yProps = (index: number) => {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
};

const TeacherClasses: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.get<any>('/classes');
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch classes');
      }
      
      // Server returns { success: true, data: [...classes] }
      const classesData = response.data && Array.isArray(response.data) 
        ? response.data 
        : (response.data && Array.isArray(response.data.data) 
          ? response.data.data 
          : []);
          
      setClasses(classesData);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      setError(err.message || 'Failed to load classes. Please try again.');
      setClasses([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchClasses();
  };

  // Get formatted schedule string
  const formatSchedule = (classItem: ClassItem) => {
    if (classItem.schedule && classItem.schedule.length > 0) {
      return classItem.schedule
        .map(s => `${s.day} - ${s.startTime} to ${s.endTime}`)
        .join(', ');
    }
    return 'Schedule not available';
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

  // Get status chip
  const getStatusChip = (classItem: ClassItem) => {
    const isToday = isClassToday(classItem);
    
    if (isToday) {
      return (
        <Chip 
          size="small" 
          label="Today" 
          color="primary" 
          sx={{ fontWeight: 'bold' }} 
        />
      );
    }
    
    return (
      <Chip 
        size="small" 
        label="Upcoming" 
        color="default" 
        variant="outlined" 
      />
    );
  };

  if (loading && !refreshing) {
    return <Loading message="Loading classes..." />;
  }

  return (
    <Box 
      sx={{ 
        display: 'flex',
        flexDirection: 'column',
        width: '100%', 
        minHeight: '100vh',
        height: '100%',
        position: 'relative',
        backgroundColor: theme.palette.background.default,
        padding: { xs: 2, sm: 3 },
        paddingTop: 0,
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <PageHeader
        title="My Classes"
        subtitle="Manage your assigned classes and subjects"
      />
      
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3, 
            borderRadius: 2,
            boxShadow: theme.shadows[2],
          }}
          action={
            <Button color="inherit" size="small" onClick={handleRefresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <Paper 
        elevation={2} 
        sx={{ 
          mt: 3, 
          borderRadius: 2,
          overflow: 'hidden',
          boxShadow: theme.shadows[2],
          width: '100%',
          backgroundColor: theme.palette.background.paper,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}
      >
        {refreshing && (
          <LinearProgress 
            sx={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              right: 0, 
              height: 3, 
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
              zIndex: 2
            }} 
          />
        )}
        
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            px: { xs: 1, sm: 2 }, 
            py: 1,
            borderBottom: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            width: '100%'
          }}
        >
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ 
              flexGrow: 1,
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
              '& .MuiTab-root': {
                minHeight: 48,
                fontWeight: 500,
              }
            }}
          >
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarIcon fontSize="small" />
                  <span>Current Classes</span>
                </Box>
              } 
              {...a11yProps(0)} 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EventNoteIcon fontSize="small" />
                  <span>Timetable</span>
                </Box>
              } 
              {...a11yProps(1)}
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AssignmentIcon fontSize="small" />
                  <span>Past Classes</span>
                </Box>
              } 
              {...a11yProps(2)}
            />
          </Tabs>
          <Tooltip title="Refresh classes">
            <IconButton 
              onClick={handleRefresh} 
              color="primary" 
              disabled={refreshing}
              sx={{ ml: 1 }}
            >
              <RefreshIcon 
                sx={{ 
                  animation: refreshing ? 'spin 1s linear infinite' : 'none',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                  }
                }} 
              />
            </IconButton>
          </Tooltip>
        </Box>

        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <TabPanel value={tabValue} index={0}>
            {refreshing ? (
              <Fade in={refreshing}>
                <Grid container spacing={3} sx={{ width: '100%', m: 0 }}>
                  {[1, 2, 3].map((item) => (
                    <Grid key={item} item xs={12} sm={6} md={4} sx={{ p: { xs: 1, sm: 1.5 } }}>
                      <Card elevation={1} sx={{ borderRadius: 2, height: '100%', opacity: 0.7 }}>
                        <CardContent>
                          <Skeleton variant="text" width="60%" height={40} />
                          <Skeleton variant="text" width="40%" height={30} />
                          <Divider sx={{ my: 1.5 }} />
                          <Box sx={{ mb: 1.5 }}>
                            <Skeleton variant="text" width="90%" height={24} />
                            <Skeleton variant="text" width="70%" height={24} />
                            <Skeleton variant="text" width="50%" height={24} />
                          </Box>
                          <Box sx={{ mt: 2, pt: 2 }}>
                            <Grid container spacing={1}>
                              <Grid item xs={6}>
                                <Skeleton variant="rounded" height={36} />
                              </Grid>
                              <Grid item xs={6}>
                                <Skeleton variant="rounded" height={36} />
                              </Grid>
                              <Grid item xs={12}>
                                <Skeleton variant="rounded" height={36} sx={{ mt: 1 }} />
                              </Grid>
                            </Grid>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Fade>
            ) : classes.length === 0 ? (
              <Box 
                sx={{ 
                  textAlign: 'center', 
                  py: 6,
                  px: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  width: '100%',
                  backgroundColor: theme.palette.background.paper,
                  height: '100%',
                  justifyContent: 'center',
                }}
              >
                <SchoolIcon sx={{ fontSize: 70, color: 'text.secondary', opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary">
                  No classes assigned to you currently.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 500, mb: 2 }}>
                  When classes are assigned to you, they will appear here. You'll be able to manage attendance, assignments and student information.
                </Typography>
                <Button 
                  variant="contained" 
                  startIcon={<RefreshIcon />} 
                  onClick={handleRefresh}
                  sx={{ mt: 1 }}
                >
                  Refresh
                </Button>
              </Box>
            ) : (
              <Grid container spacing={2} sx={{ width: '100%', m: 0 }}>
                {classes.map((classItem: ClassItem, index) => (
                  <Grid key={classItem._id} item xs={12} sm={6} md={4} sx={{ p: { xs: 1, sm: 1.5 } }}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      style={{ height: '100%' }}
                    >
                      <Card
                        elevation={1}
                        sx={{
                          borderRadius: 2,
                          height: '100%',
                          transition: 'all 0.3s',
                          '&:hover': {
                            transform: 'translateY(-5px)',
                            boxShadow: theme.shadows[8],
                            backgroundColor: theme.palette.mode === 'dark' 
                              ? theme.palette.background.paper 
                              : '#ffffff',
                          },
                          position: 'relative',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          border: isClassToday(classItem) ? `1px solid ${theme.palette.primary.main}` : 'none'
                        }}
                      >
                        {isClassToday(classItem) && (
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              right: 20,
                              borderBottomLeftRadius: 8,
                              borderBottomRightRadius: 8,
                              backgroundColor: theme.palette.primary.main,
                              px: 1.5,
                              py: 0.5,
                              zIndex: 1,
                            }}
                          >
                            <Typography variant="caption" color="primary.contrastText" fontWeight="bold">
                              TODAY
                            </Typography>
                          </Box>
                        )}
                        <CardContent sx={{ p: 2, pb: 1, flexGrow: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                            <Typography 
                              variant="h6" 
                              fontWeight="bold" 
                              sx={{ 
                                maxWidth: '80%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: 'block'
                              }}
                            >
                              {classItem.name}
                            </Typography>
                            {getStatusChip(classItem)}
                          </Box>
                          
                          <Typography 
                            variant="subtitle1" 
                            color="primary" 
                            gutterBottom
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              mb: 2
                            }}
                          >
                            Grade {classItem.grade} Section {classItem.section}
                          </Typography>
                          
                          <Divider sx={{ my: 1.5 }} />
                          
                          <Stack spacing={1.5} sx={{ mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                              <CalendarIcon 
                                fontSize="small" 
                                color="action" 
                                sx={{ mt: 0.3, flexShrink: 0 }} 
                              />
                              <Typography 
                                variant="body2" 
                                color="text.secondary"
                                sx={{ 
                                  overflow: 'hidden',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  lineHeight: 1.3
                                }}
                              >
                                {formatSchedule(classItem)}
                              </Typography>
                            </Box>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <RoomIcon fontSize="small" color="action" sx={{ flexShrink: 0 }} />
                              <Typography 
                                variant="body2" 
                                color="text.secondary"
                                sx={{ 
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: '100%'
                                }}
                              >
                                {classItem.room}
                              </Typography>
                            </Box>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <GroupIcon fontSize="small" color="action" sx={{ flexShrink: 0 }} />
                              <Typography variant="body2" color="text.secondary">
                                {classItem.currentStudents}/{classItem.maxStudents} Students
                              </Typography>
                            </Box>
                          </Stack>
                        </CardContent>
                        
                        <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
                          <Grid container spacing={1}>
                            <Grid item xs={6}>
                              <Button
                                variant={isClassToday(classItem) ? "contained" : "outlined"}
                                size="small"
                                fullWidth
                                component={Link}
                                to={`/teacher/students?class=${classItem._id}`}
                                startIcon={<PeopleIcon />}
                                color={isClassToday(classItem) ? "primary" : "inherit"}
                              >
                                Students
                              </Button>
                            </Grid>
                            <Grid item xs={6}>
                              <Button
                                variant="outlined"
                                size="small"
                                fullWidth
                                component={Link}
                                to={`/teacher/attendance?class=${classItem._id}`}
                                startIcon={<EventNoteIcon />}
                              >
                                Attend
                              </Button>
                            </Grid>
                            <Grid item xs={12}>
                              <Button
                                variant="contained"
                                size="small"
                                fullWidth
                                component={Link}
                                to={`/teacher/assignments?class=${classItem._id}`}
                                startIcon={<AssignmentIcon />}
                                sx={{ mt: 1 }}
                                color="secondary"
                              >
                                Assignments
                              </Button>
                            </Grid>
                          </Grid>
                        </CardActions>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Box sx={{ width: '100%', height: '100%', backgroundColor: theme.palette.background.paper }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Weekly Schedule
                </Typography>
                <Chip 
                  icon={<CalendarIcon />}
                  label={`Today: ${getDayOfWeek()}`}
                  color="primary"
                  variant="outlined"
                />
              </Box>
              
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 3, 
                  bgcolor: theme.palette.background.default, 
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  height: 'calc(100% - 80px)'
                }}
              >
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <CalendarIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
                  <Typography variant="h5" gutterBottom>
                    Timetable Feature Coming Soon
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, margin: '0 auto', mb: 3 }}>
                    Your weekly class schedule will be displayed here with visual representation of your teaching hours.
                  </Typography>
                  <Button variant="outlined" startIcon={<CalendarIcon />} disabled>
                    View Sample Timetable
                  </Button>
                </Box>
              </Paper>
            </Box>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Box sx={{ width: '100%', height: '100%', backgroundColor: theme.palette.background.paper }}>
              <Typography variant="h6" gutterBottom>
                Past Classes
              </Typography>
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 3, 
                  bgcolor: theme.palette.background.default, 
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  height: 'calc(100% - 60px)'
                }}
              >
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
                  <Typography variant="h5" gutterBottom>
                    Past Classes Feature Coming Soon
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, margin: '0 auto', mb: 3 }}>
                    Your teaching history and past class records will be displayed here with detailed analytics.
                  </Typography>
                  <Button variant="outlined" startIcon={<AssignmentIcon />} disabled>
                    View Sample Reports
                  </Button>
                </Box>
              </Paper>
            </Box>
          </TabPanel>
        </Box>
      </Paper>
    </Box>
  );
};

export default TeacherClasses;