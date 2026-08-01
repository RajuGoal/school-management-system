// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  Divider,
  Grid,
  Paper,
  Typography,
  Alert,
  Stack,
  LinearProgress,
  useTheme,
  Avatar,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  School as SchoolIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Book as BookIcon,
  AccessTime as AccessTimeIcon,
  Description as DescriptionIcon,
  Room as RoomIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Define types
interface ClassItem {
  _id: string;
  name: string;
  grade: number;
  section: string;
  classTeacher: string;
  room: string;
  maxStudents: number;
  currentStudents: number;
  subjects: Subject[];
  schedule?: {
    day: string;
    startTime: string;
    endTime: string;
  }[];
}

interface Subject {
  _id: string;
  name: string;
  code: string;
  description?: string;
  teacher: Teacher;
}

interface Teacher {
  _id: string;
  name: string;
  email: string;
  subjects?: string[];
  profilePicture?: string;
}

const StudentClasses: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/classes/student');
      
      if (response.success) {
        const classesData = response.data as any;
        setClasses(
          Array.isArray(classesData.data) 
            ? classesData.data 
            : Array.isArray(classesData)
              ? classesData
              : []
        );
      } else {
        setError(response.error || 'Failed to load classes');
      }
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      setError(err.message || 'An error occurred while fetching classes');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchClasses();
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

  // Get class schedule for today if any
  const getTodaysSchedule = (classItem: ClassItem) => {
    const today = getDayOfWeek();
    return classItem.schedule?.find(s => s.day === today);
  };

  if (loading && !refreshing) {
    return <Loading message="Loading your classes..." />;
  }

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        title="My Classes"
        subtitle="View your enrolled classes and subjects"
      />
      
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
      
      {/* Today's Classes Summary */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 4, 
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight="medium">
            <CalendarIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Today's Classes
          </Typography>
          <Chip 
            icon={<CalendarIcon />}
            label={`Today: ${getDayOfWeek()}`}
            color="primary"
            variant="outlined"
          />
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        {classes.filter(c => isClassToday(c)).length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CalendarIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              No classes scheduled for today.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {classes
              .filter(c => isClassToday(c))
              .map((classItem) => {
                const todaySchedule = getTodaysSchedule(classItem);
                return (
                  <Grid item xs={12} sm={6} md={4} key={classItem._id}>
                    <Card 
                      elevation={3}
                      sx={{ 
                        borderRadius: 2,
                        height: '100%',
                        borderLeft: `4px solid ${theme.palette.primary.main}`,
                        transition: 'transform 0.2s',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                        },
                      }}
                    >
                      <CardContent>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                          {classItem.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Grade {classItem.grade} - Section {classItem.section}
                        </Typography>
                        
                        <Divider sx={{ my: 1.5 }} />
                        
                        <Stack spacing={1}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccessTimeIcon fontSize="small" color="action" />
                            <Typography variant="body2">
                              {todaySchedule ? `${todaySchedule.startTime} - ${todaySchedule.endTime}` : 'Time not specified'}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <RoomIcon fontSize="small" color="action" />
                            <Typography variant="body2">
                              Room: {classItem.room}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PersonIcon fontSize="small" color="action" />
                            <Typography variant="body2">
                              Teacher: {classItem.classTeacher}
                            </Typography>
                          </Box>
                        </Stack>
                      </CardContent>
                      
                      <CardActions sx={{ p: 2, pt: 0 }}>
                        <Button
                          size="small"
                          startIcon={<BookIcon />}
                          component={Link}
                          to={`/student/materials?class=${classItem._id}`}
                        >
                          Materials
                        </Button>
                        <Button
                          size="small"
                          color="primary"
                          variant="contained"
                          startIcon={<DescriptionIcon />}
                          component={Link}
                          to={`/student/assignments?class=${classItem._id}`}
                          sx={{ ml: 'auto' }}
                        >
                          Assignments
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                );
              })}
          </Grid>
        )}
      </Paper>
      
      {/* All Classes */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight="medium">
          <SchoolIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          All Enrolled Classes
        </Typography>
        <Tooltip title="Refresh">
          <IconButton onClick={handleRefresh} disabled={refreshing}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>
      
      {classes.length === 0 ? (
        <Paper 
          elevation={0} 
          sx={{ 
            p: 4, 
            textAlign: 'center',
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <SchoolIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No enrolled classes found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            You are not enrolled in any classes. Please contact your administrator.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {classes.map((classItem, index) => (
            <Grid key={classItem._id} item xs={12}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Paper 
                  elevation={0} 
                  sx={{ 
                    p: 0, 
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: `1px solid ${theme.palette.divider}`
                  }}
                >
                  {/* Class Header */}
                  <Box 
                    sx={{ 
                      p: 3, 
                      backgroundColor: isClassToday(classItem) 
                        ? theme.palette.primary.light + '20' 
                        : theme.palette.background.default,
                      borderBottom: `1px solid ${theme.palette.divider}`
                    }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={6} md={8}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar
                            sx={{
                              bgcolor: theme.palette.primary.main,
                              width: 50,
                              height: 50,
                              mr: 2,
                            }}
                          >
                            <SchoolIcon />
                          </Avatar>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="h6" fontWeight="bold">
                                {classItem.name}
                              </Typography>
                              {isClassToday(classItem) && (
                                <Chip size="small" label="Today" color="primary" />
                              )}
                            </Box>
                            <Typography variant="body1" color="text.secondary">
                              Grade {classItem.grade} - Section {classItem.section}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      
                      <Grid item xs={12} sm={6} md={4}>
                        <Stack spacing={1}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PersonIcon fontSize="small" color="action" />
                            <Typography variant="body2">
                              Teacher: {classItem.classTeacher}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <RoomIcon fontSize="small" color="action" />
                            <Typography variant="body2">
                              Room: {classItem.room}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>
                    </Grid>
                  </Box>
                  
                  {/* Class Schedule */}
                  <Box sx={{ p: 3 }}>
                    <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                      <CalendarIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: 20 }} />
                      Class Schedule
                    </Typography>
                    
                    {!classItem.schedule || classItem.schedule.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        No schedule information available.
                      </Typography>
                    ) : (
                      <Grid container spacing={2} sx={{ mt: 1 }}>
                        {classItem.schedule.map((scheduleItem, idx) => (
                          <Grid item xs={12} sm={6} md={4} lg={3} key={idx}>
                            <Card
                              variant="outlined"
                              sx={{
                                p: 1.5,
                                borderRadius: 2,
                                backgroundColor: scheduleItem.day === getDayOfWeek() 
                                  ? theme.palette.primary.light + '20'
                                  : 'transparent',
                                borderColor: scheduleItem.day === getDayOfWeek()
                                  ? theme.palette.primary.main
                                  : theme.palette.divider,
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <CalendarIcon 
                                  fontSize="small" 
                                  color={scheduleItem.day === getDayOfWeek() ? "primary" : "action"} 
                                  sx={{ mr: 1 }} 
                                />
                                <Typography variant="subtitle2" fontWeight="medium">
                                  {scheduleItem.day}
                                </Typography>
                              </Box>
                              <Typography variant="body2" color="text.secondary">
                                {scheduleItem.startTime} - {scheduleItem.endTime}
                              </Typography>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    )}
                  </Box>
                  
                  {/* Class Subjects */}
                  <Box sx={{ p: 3, pt: 0 }}>
                    <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                      <BookIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: 20 }} />
                      Subjects
                    </Typography>
                    
                    {!classItem.subjects || classItem.subjects.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        No subject information available.
                      </Typography>
                    ) : (
                      <Grid container spacing={2} sx={{ mt: 1 }}>
                        {classItem.subjects.map((subject) => (
                          <Grid item xs={12} sm={6} md={4} key={subject._id}>
                            <Card
                              variant="outlined"
                              sx={{
                                p: 2,
                                borderRadius: 2,
                              }}
                            >
                              <Typography variant="subtitle2" fontWeight="medium" gutterBottom>
                                {subject.name}
                              </Typography>
                              
                              {subject.code && (
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                  Code: {subject.code}
                                </Typography>
                              )}
                              
                              {subject.description && (
                                <Typography 
                                  variant="body2" 
                                  color="text.secondary"
                                  sx={{ 
                                    mb: 1.5,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                  }}
                                >
                                  {subject.description}
                                </Typography>
                              )}
                              
                              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                <Avatar
                                  src={subject.teacher?.profilePicture}
                                  sx={{ width: 24, height: 24, mr: 1 }}
                                >
                                  <PersonIcon fontSize="small" />
                                </Avatar>
                                <Typography variant="body2" color="text.secondary">
                                  {subject.teacher?.name || 'Teacher not assigned'}
                                </Typography>
                              </Box>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    )}
                  </Box>
                  
                  {/* Class Actions */}
                  <Box 
                    sx={{ 
                      p: 2, 
                      borderTop: `1px solid ${theme.palette.divider}`,
                      backgroundColor: theme.palette.background.default,
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 1
                    }}
                  >
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<BookIcon />}
                      component={Link}
                      to={`/student/materials?class=${classItem._id}`}
                    >
                      Class Materials
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<DescriptionIcon />}
                      component={Link}
                      to={`/student/assignments?class=${classItem._id}`}
                    >
                      Assignments
                    </Button>
                  </Box>
                </Paper>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default StudentClasses; 