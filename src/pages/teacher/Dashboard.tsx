import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import {
  EventNote as EventNoteIcon,
  Class as ClassIcon,
  Assignment as AssignmentIcon,
  Face as FaceIcon,
  MenuBook as MenuBookIcon,
  Refresh as RefreshIcon,
  ArrowForward as ArrowForwardIcon,
  MoreVert as MoreVertIcon,
  Check as CheckIcon,
  Grading as GradingIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import { useAuth } from '../../context/AuthContext';

// Mock data for teacher dashboard
const mockStats = {
  totalStudents: 120,
  totalClasses: 4,
  attendanceToday: 95,
  upcomingAssignments: 3,
  completedAssignments: 7,
  weeklyHours: 22,
};

// Mock class data
const mockClassSchedule = [
  { time: '08:00 - 09:30', subject: 'Mathematics', class: '10-A', room: 'A-101' },
  { time: '09:45 - 11:15', subject: 'Science', class: '9-B', room: 'Lab-3' },
  { time: '11:30 - 13:00', subject: 'Physics', class: '12-C', room: 'Lab-1' },
  { time: '14:00 - 15:30', subject: 'Chemistry', class: '11-A', room: 'Lab-2' },
];

// Mock task data
const mockTasks = [
  { 
    id: 1, 
    title: 'Grade midterm papers',
    dueDate: '2023-05-15',
    priority: 'high',
    class: '10-A',
    completed: false,
  },
  { 
    id: 2, 
    title: 'Prepare weekly quiz',
    dueDate: '2023-05-12',
    priority: 'medium',
    class: 'Science',
    completed: false,
  },
  { 
    id: 3, 
    title: 'Submit monthly progress report',
    dueDate: '2023-05-30',
    priority: 'medium',
    class: 'All',
    completed: false,
  },
  { 
    id: 4, 
    title: 'Update lesson plans',
    dueDate: '2023-05-10',
    priority: 'low',
    class: 'All',
    completed: true,
  },
];

// Student performance data
const studentPerformance = [
  { classname: 'Class 10-A', avgScore: 83 },
  { classname: 'Class 9-B', avgScore: 78 },
  { classname: 'Class 12-C', avgScore: 90 },
  { classname: 'Class 11-A', avgScore: 76 },
];

const TeacherDashboard: React.FC = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tasks, setTasks] = useState(mockTasks);
  const stats = mockStats;
  const todaySchedule = mockClassSchedule;

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate API refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleTaskComplete = (taskId: number) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  if (loading) {
    return <Loading message="Loading teacher dashboard..." />;
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  const statCards = [
    {
      title: 'My Students',
      value: stats.totalStudents,
      icon: <FaceIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: theme.palette.primary.main,
      link: '/teacher/students',
    },
    {
      title: 'My Classes',
      value: stats.totalClasses,
      icon: <ClassIcon sx={{ fontSize: 40, color: theme.palette.success.main }} />,
      color: theme.palette.success.main,
      link: '/teacher/classes',
    },
    {
      title: 'Today\'s Attendance',
      value: `${stats.attendanceToday}%`,
      icon: <EventNoteIcon sx={{ fontSize: 40, color: theme.palette.info.main }} />,
      color: theme.palette.info.main,
      link: '/teacher/attendance',
    },
    {
      title: 'Weekly Hours',
      value: stats.weeklyHours,
      icon: <MenuBookIcon sx={{ fontSize: 40, color: theme.palette.warning.main }} />,
      color: theme.palette.warning.main,
      link: '/teacher/schedule',
    },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <PageHeader
          title={`Welcome, ${user?.name || 'Teacher'}!`}
          subtitle={`Today is ${format(new Date(), 'EEEE, MMMM d, yyyy')}`}
        />
        <IconButton 
          color="primary" 
          onClick={handleRefresh} 
          disabled={refreshing}
          sx={{ height: 'fit-content' }}
        >
          <RefreshIcon />
        </IconButton>
      </Box>

      {refreshing && (
        <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', margin: -1.5 }}>
          {statCards.map((card, index) => (
            <Box 
              key={index}
              sx={{
                width: { xs: '100%', sm: '50%', md: '25%' },
                padding: 1.5
              }}
            >
              <motion.div variants={item}>
                <Card 
                  elevation={2}
                  sx={{ 
                    borderRadius: 4,
                    height: '100%',
                    borderTop: `4px solid ${card.color}`,
                    transition: 'transform 0.3s',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: theme.shadows[8],
                    },
                  }}
                >
                  <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h6" color="textSecondary" gutterBottom>
                          {card.title}
                        </Typography>
                        <Typography variant="h3" fontWeight="bold">
                          {card.value}
                        </Typography>
                      </Box>
                      {card.icon}
                    </Box>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'flex-end', p: 1 }}>
                    <Button 
                      size="small" 
                      endIcon={<ArrowForwardIcon />}
                      href={card.link}
                    >
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              </motion.div>
            </Box>
          ))}
        </Box>
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        style={{ marginTop: '24px' }}
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', margin: -1.5 }}>
          <Box 
            sx={{
              width: { xs: '100%', md: '60%' },
              padding: 1.5
            }}
          >
            <Stack spacing={3}>
              <motion.div variants={item}>
                <Paper 
                  elevation={2} 
                  sx={{ 
                    p: 3, 
                    borderRadius: 4,
                    borderLeft: `4px solid ${theme.palette.primary.main}`,
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Today's Class Schedule</Typography>
                    <Button 
                      size="small" 
                      endIcon={<ArrowForwardIcon />}
                      href="/teacher/schedule"
                    >
                      Full Schedule
                    </Button>
                  </Box>
                  <Box>
                    {todaySchedule.map((schedule, index) => (
                      <Box 
                        key={index}
                        sx={{
                          display: 'flex', 
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          py: 1.5,
                          borderBottom: index < todaySchedule.length - 1 ? `1px solid ${theme.palette.divider}` : 'none'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box 
                            sx={{ 
                              width: 8, 
                              height: 8, 
                              borderRadius: '50%', 
                              bgcolor: index === 0 
                                ? theme.palette.error.main 
                                : index === 1 
                                ? theme.palette.warning.main 
                                : theme.palette.success.main,
                              mr: 2
                            }} 
                          />
                          <Box>
                            <Typography variant="subtitle1">{schedule.subject}</Typography>
                            <Typography variant="body2" color="textSecondary">
                              Class {schedule.class} • Room {schedule.room}
                            </Typography>
                          </Box>
                        </Box>
                        <Chip 
                          label={schedule.time} 
                          size="small" 
                          sx={{ fontWeight: 'medium' }}
                          color={index === 0 ? "error" : index === 1 ? "warning" : "default"}
                        />
                      </Box>
                    ))}
                  </Box>
                </Paper>
              </motion.div>

              <motion.div variants={item}>
                <Paper 
                  elevation={2} 
                  sx={{ 
                    p: 3, 
                    borderRadius: 4,
                    borderLeft: `4px solid ${theme.palette.success.main}`,
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Class Performance</Typography>
                    <IconButton size="small">
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                  <Box>
                    {studentPerformance.map((perf) => (
                      <Box key={perf.classname} sx={{ mb: 2 }}>
                        <Box display="flex" justifyContent="space-between" mb={0.5}>
                          <Typography variant="body2">{perf.classname}</Typography>
                          <Typography variant="body2" fontWeight="medium">{perf.avgScore}%</Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={perf.avgScore} 
                          sx={{ 
                            height: 8, 
                            borderRadius: 1,
                            bgcolor: theme.palette.grey[200],
                            '& .MuiLinearProgress-bar': {
                              bgcolor: perf.avgScore > 85 
                                ? theme.palette.success.main 
                                : perf.avgScore > 75
                                ? theme.palette.info.main
                                : theme.palette.warning.main
                            }
                          }} 
                        />
                      </Box>
                    ))}
                  </Box>
                </Paper>
              </motion.div>
            </Stack>
          </Box>

          <Box 
            sx={{
              width: { xs: '100%', md: '40%' },
              padding: 1.5
            }}
          >
            <Stack spacing={3}>
              <motion.div variants={item}>
                <Paper 
                  elevation={2} 
                  sx={{ 
                    p: 3, 
                    borderRadius: 4,
                    borderLeft: `4px solid ${theme.palette.warning.main}`,
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Upcoming Events</Typography>
                    <Button 
                      size="small" 
                      endIcon={<ArrowForwardIcon />}
                      href="/teacher/calendar"
                    >
                      Calendar
                    </Button>
                  </Box>
                  <Box>
                    <Typography variant="body2" paragraph>
                      <strong>May 15:</strong> Parent-Teacher Meeting
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>May 20:</strong> Science Exhibition
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <strong>May 25:</strong> Annual Sports Day
                    </Typography>
                    <Typography variant="body2">
                      <strong>May 30:</strong> Final Exam Preparation Week
                    </Typography>
                  </Box>
                </Paper>
              </motion.div>

              <motion.div variants={item}>
                <Paper 
                  elevation={2} 
                  sx={{ 
                    p: 3, 
                    borderRadius: 4,
                    borderLeft: `4px solid ${theme.palette.info.main}`,
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Tasks & Reminders</Typography>
                    <Button 
                      size="small" 
                      endIcon={<ArrowForwardIcon />}
                      href="/teacher/tasks"
                    >
                      All Tasks
                    </Button>
                  </Box>
                  <Box>
                    {tasks.filter(task => !task.completed).map((task) => (
                      <Box 
                        key={task.id}
                        sx={{
                          display: 'flex', 
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          py: 1.5,
                          borderBottom: `1px solid ${theme.palette.divider}`
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                          <Box 
                            sx={{ 
                              width: 10, 
                              height: 10, 
                              borderRadius: '50%', 
                              bgcolor: task.priority === 'high' 
                                ? theme.palette.error.main 
                                : task.priority === 'medium' 
                                ? theme.palette.warning.main
                                : theme.palette.success.main,
                              mr: 2
                            }} 
                          />
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {task.title}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              Due: {format(new Date(task.dueDate), 'MMM d, yyyy')} • {task.class}
                            </Typography>
                          </Box>
                        </Box>
                        <IconButton 
                          size="small" 
                          onClick={() => handleTaskComplete(task.id)}
                          color="primary"
                        >
                          <CheckIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}
                    {tasks.filter(task => !task.completed).length === 0 && (
                      <Typography variant="body2" color="textSecondary" sx={{ py: 2, textAlign: 'center' }}>
                        No pending tasks. Great job!
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </motion.div>

              <motion.div variants={item}>
                <Paper 
                  elevation={2} 
                  sx={{ 
                    p: 3, 
                    borderRadius: 4,
                    borderLeft: `4px solid ${theme.palette.error.main}`,
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Quick Actions</Typography>
                  </Box>
                  <Box display="flex" flexWrap="wrap" sx={{ m: -0.5 }}>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="primary" 
                        startIcon={<EventNoteIcon />}
                        href="/teacher/attendance/take"
                        sx={{ borderRadius: 2 }}
                      >
                        Take Attendance
                      </Button>
                    </Box>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="info" 
                        startIcon={<AssignmentIcon />}
                        href="/teacher/assignments/create"
                        sx={{ borderRadius: 2 }}
                      >
                        Create Assignment
                      </Button>
                    </Box>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="success" 
                        startIcon={<GradingIcon />}
                        href="/teacher/grades/enter"
                        sx={{ borderRadius: 2 }}
                      >
                        Enter Grades
                      </Button>
                    </Box>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="warning" 
                        startIcon={<MenuBookIcon />}
                        href="/teacher/materials"
                        sx={{ borderRadius: 2 }}
                      >
                        Teaching Materials
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              </motion.div>
            </Stack>
          </Box>
        </Box>
      </motion.div>
    </Box>
  );
};

export default TeacherDashboard; 