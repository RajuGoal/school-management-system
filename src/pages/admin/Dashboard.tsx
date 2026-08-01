// @ts-ignore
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
  Alert,
} from '@mui/material';
import {
  People as PeopleIcon,
  EventNote as EventNoteIcon,
  Class as ClassIcon,
  Assignment as AssignmentIcon,
  Face as FaceIcon,
  Refresh as RefreshIcon,
  ArrowForward as ArrowForwardIcon,
  MoreVert as MoreVertIcon,
  Report as ReportIcon,
  PersonAdd as PersonAddIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// Define types for our data
interface DashboardStats {
  totalTeachers: number;
  totalStudents: number;
  totalClasses: number;
  attendanceToday: number;
  pendingAssignments: number;
  budget: number;
  budgetSpent: number;
  budgetRemaining: number;
}

interface Activity {
  id: string;
  user: string;
  action: string;
  time: string;
  type: string;
}

interface PerformanceMetric {
  subject: string;
  avgScore: number;
}

interface DashboardData {
  stats: DashboardStats;
  activities: Activity[];
  performanceMetrics: PerformanceMetric[];
}

const Dashboard: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      const response = await api.get<DashboardData>('/admin/dashboard');
      
      if (response.success && response.data) {
        setDashboardData(response.data);
      } else {
        setError(response.error || 'Failed to load dashboard data');
      }
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleNavigateToTeachers = () => {
    navigate('/admin/teachers');
  };

  const handleViewTeacherDetails = (teacherId: string) => {
    navigate(`/admin/teachers/view/${teacherId}`);
  };

  if (loading) {
    return <Loading message="Loading dashboard..." />;
  }

  // Use fallback data if API call fails or returns no data
  const stats = dashboardData?.stats || {
    totalTeachers: 0,
    totalStudents: 0,
    totalClasses: 0,
    attendanceToday: 0,
    pendingAssignments: 0,
    budget: 0,
    budgetSpent: 0,
    budgetRemaining: 0
  };
  
  const activities = dashboardData?.activities || [];
  const performanceMetrics = dashboardData?.performanceMetrics || [];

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
      title: 'Teachers',
      value: stats.totalTeachers,
      icon: <PeopleIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />,
      color: theme.palette.primary.main,
      link: '/admin/teachers',
      onClick: handleNavigateToTeachers
    },
    {
      title: 'Students',
      value: stats.totalStudents,
      icon: <FaceIcon sx={{ fontSize: 40, color: theme.palette.success.main }} />,
      color: theme.palette.success.main,
      link: '/admin/students',
    },
    {
      title: 'Classes',
      value: stats.totalClasses,
      icon: <ClassIcon sx={{ fontSize: 40, color: theme.palette.info.main }} />,
      color: theme.palette.info.main,
      link: '/admin/classes',
    },
    {
      title: 'Attendance Today',
      value: `${stats.attendanceToday}%`,
      icon: <EventNoteIcon sx={{ fontSize: 40, color: theme.palette.warning.main }} />,
      color: theme.palette.warning.main,
      link: '/admin/attendance',
    },
    {
      title: 'Pending Tasks',
      value: stats.pendingAssignments,
      icon: <AssignmentIcon sx={{ fontSize: 40, color: theme.palette.error.main }} />,
      color: theme.palette.error.main,
      link: '/admin/tasks',
    },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <PageHeader
          title={`Welcome, ${user?.name || 'Admin'}!`}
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

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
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
                width: { xs: '100%', sm: '50%', md: '20%' },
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
                      cursor: 'pointer'
                    },
                  }}
                  onClick={card.onClick}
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
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(card.link);
                      }}
                    >
                      Details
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
              width: { xs: '100%', md: '66.67%' },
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
                    <Typography variant="h6">Recent Activity</Typography>
                    <Button 
                      size="small" 
                      endIcon={<ArrowForwardIcon />}
                      onClick={() => navigate('/admin/activity-log')}
                    >
                      View All
                    </Button>
                  </Box>
                  <Box>
                    {activities.length > 0 ? (
                      activities.map((activity, index) => (
                        <Box 
                          key={activity.id}
                          sx={{
                            display: 'flex', 
                            alignItems: 'center',
                            py: 1.5,
                            borderBottom: index < activities.length - 1 ? `1px solid ${theme.palette.divider}` : 'none'
                          }}
                        >
                          <Box 
                            sx={{ 
                              width: 10, 
                              height: 10, 
                              borderRadius: '50%', 
                              bgcolor: activity.type === 'student' 
                                ? theme.palette.success.main 
                                : activity.type === 'teacher'
                                ? theme.palette.primary.main
                                : activity.type === 'admin'
                                ? theme.palette.warning.main
                                : theme.palette.info.main,
                              mr: 2
                            }} 
                          />
                          <Box flex={1}>
                            <Typography variant="body2">
                              <Typography component="span" fontWeight="bold">{activity.user}</Typography> {activity.action}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {format(new Date(activity.time), 'MMM d, yyyy • h:mm a')}
                            </Typography>
                          </Box>
                          <Chip 
                            label={activity.type} 
                            size="small" 
                            sx={{ textTransform: 'capitalize' }}
                            color={
                              activity.type === 'student' 
                                ? 'success' 
                                : activity.type === 'teacher'
                                ? 'primary'
                                : activity.type === 'admin'
                                ? 'warning'
                                : 'info'
                            }
                          />
                        </Box>
                      ))
                    ) : (
                      <Typography color="textSecondary" align="center" py={2}>
                        No recent activities found.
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
                    borderLeft: `4px solid ${theme.palette.success.main}`,
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Performance by Subject</Typography>
                    <IconButton size="small">
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                  <Box>
                    {performanceMetrics.map((metric) => (
                      <Box key={metric.subject} sx={{ mb: 2 }}>
                        <Box display="flex" justifyContent="space-between" mb={0.5}>
                          <Typography variant="body2">{metric.subject}</Typography>
                          <Typography variant="body2" fontWeight="medium">{metric.avgScore}%</Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={metric.avgScore} 
                          sx={{ 
                            height: 8, 
                            borderRadius: 1,
                            bgcolor: theme.palette.grey[200],
                            '& .MuiLinearProgress-bar': {
                              bgcolor: metric.avgScore > 80 
                                ? theme.palette.success.main 
                                : metric.avgScore > 70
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
              width: { xs: '100%', md: '33.33%' },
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
                  <Typography variant="h6" gutterBottom>
                    Upcoming Events
                  </Typography>
                  <Box>
                    <Typography variant="body2" paragraph>
                      <Typography component="span" fontWeight="bold">May 15:</Typography> Parent-Teacher Meeting
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <Typography component="span" fontWeight="bold">May 20:</Typography> Science Exhibition
                    </Typography>
                    <Typography variant="body2" paragraph>
                      <Typography component="span" fontWeight="bold">May 25:</Typography> Annual Sports Day
                    </Typography>
                    <Typography variant="body2">
                      <Typography component="span" fontWeight="bold">Jun 5:</Typography> End of Semester Exams Begin
                    </Typography>
                  </Box>
                  <Box mt={2} textAlign="right">
                    <Button 
                      size="small" 
                      endIcon={<ArrowForwardIcon />}
                      onClick={() => navigate('/admin/calendar')}
                    >
                      View Calendar
                    </Button>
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
                  <Typography variant="h6" gutterBottom>
                    Budget Overview
                  </Typography>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">Total Budget</Typography>
                      <Typography variant="body1" fontWeight="bold">
                        ${stats.budget.toLocaleString()}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">Spent</Typography>
                      <Typography variant="body1" color="error.main">
                        ${stats.budgetSpent.toLocaleString()}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between" mb={2}>
                      <Typography variant="body2">Remaining</Typography>
                      <Typography variant="body1" color="success.main">
                        ${stats.budgetRemaining.toLocaleString()}
                      </Typography>
                    </Stack>
                    <LinearProgress 
                      variant="determinate" 
                      value={(stats.budgetSpent / stats.budget) * 100} 
                      sx={{ 
                        height: 10, 
                        borderRadius: 2,
                        mb: 2
                      }} 
                    />
                    <Typography variant="caption" color="textSecondary">
                      {Math.round((stats.budgetSpent / stats.budget) * 100)}% of budget used
                    </Typography>
                  </Box>
                  <Box mt={2} textAlign="right">
                    <Button 
                      size="small" 
                      endIcon={<ArrowForwardIcon />}
                      onClick={() => navigate('/admin/finance')}
                    >
                      Financial Details
                    </Button>
                  </Box>
                </Paper>
              </motion.div>

              <motion.div variants={item}>
                <Paper 
                  elevation={2} 
                  sx={{ 
                    p: 3, 
                    borderRadius: 4,
                    borderLeft: `4px solid ${theme.palette.primary.main}`,
                  }}
                >
                  <Typography variant="h6" gutterBottom>
                    Quick Actions
                  </Typography>
                  <Box display="flex" flexWrap="wrap" sx={{ m: -0.5 }}>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="primary" 
                        startIcon={<PersonAddIcon />}
                        onClick={() => navigate('/admin/teachers/add')}
                        sx={{ borderRadius: 2 }}
                      >
                        Add Teacher
                      </Button>
                    </Box>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="success" 
                        startIcon={<FaceIcon />}
                        onClick={() => navigate('/admin/students/add')}
                        sx={{ borderRadius: 2 }}
                      >
                        Add Student
                      </Button>
                    </Box>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="info" 
                        startIcon={<SchoolIcon />}
                        onClick={() => navigate('/admin/classes/add')}
                        sx={{ borderRadius: 2 }}
                      >
                        Add Class
                      </Button>
                    </Box>
                    <Box sx={{ p: 0.5, width: '50%' }}>
                      <Button 
                        fullWidth 
                        variant="outlined" 
                        color="warning" 
                        startIcon={<ReportIcon />}
                        onClick={() => navigate('/admin/reports')}
                        sx={{ borderRadius: 2 }}
                      >
                        View Reports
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

export default Dashboard; 