// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  useTheme,
} from '@mui/material';
import {
  Grade as GradeIcon,
  School as SchoolIcon,
  Assessment as AssessmentIcon,
  BarChart as BarChartIcon,
  Timeline as TimelineIcon,
  EmojiEvents as TrophyIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import api from '../../services/api';

// Define interfaces for grade data
interface GradeItem {
  subject: string;
  grade: string;
  percentage: number;
  status: 'excellent' | 'good' | 'average' | 'poor';
  creditHours: number;
  midterm: number;
  final: number;
  assignments: number;
  quizzes: number;
  total: number;
}

interface ExamResult {
  exam: string;
  date: string;
  grades: {
    subject: string;
    marks: number;
    totalMarks: number;
    grade: string;
    percentage: number;
  }[];
}

// Mock grade data
const mockGrades: GradeItem[] = [
  {
    subject: 'Mathematics',
    grade: 'A',
    percentage: 92,
    status: 'excellent',
    creditHours: 4,
    midterm: 45,
    final: 90,
    assignments: 95,
    quizzes: 88,
    total: 92,
  },
  {
    subject: 'Physics',
    grade: 'A-',
    percentage: 89,
    status: 'good',
    creditHours: 4,
    midterm: 42,
    final: 86,
    assignments: 90,
    quizzes: 85,
    total: 89,
  },
  {
    subject: 'Chemistry',
    grade: 'B+',
    percentage: 87,
    status: 'good',
    creditHours: 3,
    midterm: 40,
    final: 84,
    assignments: 88,
    quizzes: 82,
    total: 87,
  },
  {
    subject: 'English',
    grade: 'A',
    percentage: 94,
    status: 'excellent',
    creditHours: 3,
    midterm: 47,
    final: 92,
    assignments: 96,
    quizzes: 90,
    total: 94,
  },
  {
    subject: 'History',
    grade: 'B',
    percentage: 84,
    status: 'good',
    creditHours: 3,
    midterm: 38,
    final: 80,
    assignments: 85,
    quizzes: 80,
    total: 84,
  },
  {
    subject: 'Computer Science',
    grade: 'A+',
    percentage: 97,
    status: 'excellent',
    creditHours: 4,
    midterm: 49,
    final: 95,
    assignments: 98,
    quizzes: 94,
    total: 97,
  },
];

// Mock exam results
const mockExamResults: ExamResult[] = [
  {
    exam: 'Mid-Term Examination',
    date: '2023-10-15',
    grades: [
      { subject: 'Mathematics', marks: 45, totalMarks: 50, grade: 'A', percentage: 90 },
      { subject: 'Physics', marks: 42, totalMarks: 50, grade: 'B+', percentage: 84 },
      { subject: 'Chemistry', marks: 40, totalMarks: 50, grade: 'B', percentage: 80 },
      { subject: 'English', marks: 47, totalMarks: 50, grade: 'A+', percentage: 94 },
      { subject: 'History', marks: 38, totalMarks: 50, grade: 'C+', percentage: 76 },
      { subject: 'Computer Science', marks: 49, totalMarks: 50, grade: 'A+', percentage: 98 },
    ],
  },
  {
    exam: 'Final Examination',
    date: '2023-12-10',
    grades: [
      { subject: 'Mathematics', marks: 90, totalMarks: 100, grade: 'A', percentage: 90 },
      { subject: 'Physics', marks: 86, totalMarks: 100, grade: 'B+', percentage: 86 },
      { subject: 'Chemistry', marks: 84, totalMarks: 100, grade: 'B', percentage: 84 },
      { subject: 'English', marks: 92, totalMarks: 100, grade: 'A', percentage: 92 },
      { subject: 'History', marks: 80, totalMarks: 100, grade: 'B-', percentage: 80 },
      { subject: 'Computer Science', marks: 95, totalMarks: 100, grade: 'A+', percentage: 95 },
    ],
  },
];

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

const StudentGrades: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [tabValue, setTabValue] = useState(0);
  const [gpa, setGpa] = useState(0);

  useEffect(() => {
    // In a real app, fetch grades from the API
    const fetchGrades = async () => {
      try {
        // For demo purposes, we'll use mock data
        // const response = await api.get('/students/grades');
        // if (response.success) {
        //   setGrades(response.data.grades);
        //   setExamResults(response.data.examResults);
        //   setGpa(response.data.gpa);
        // } else {
        //   setError(response.error || 'Failed to load grades');
        // }

        // Using mock data
        setGrades(mockGrades);
        setExamResults(mockExamResults);
        
        // Calculate GPA from mock data
        // Simple GPA calculation: A=4.0, A-=3.7, B+=3.3, B=3.0, etc.
        const gradePoints = {
          'A+': 4.0,
          'A': 4.0,
          'A-': 3.7,
          'B+': 3.3,
          'B': 3.0,
          'B-': 2.7,
          'C+': 2.3,
          'C': 2.0,
          'C-': 1.7,
          'D+': 1.3,
          'D': 1.0,
          'F': 0,
        };
        
        const totalCreditHours = mockGrades.reduce((sum, grade) => sum + grade.creditHours, 0);
        const totalWeightedGradePoints = mockGrades.reduce((sum, grade) => {
          const gradeValue = gradePoints[grade.grade as keyof typeof gradePoints] || 0;
          return sum + (gradeValue * grade.creditHours);
        }, 0);
        
        const calculatedGpa = totalWeightedGradePoints / totalCreditHours;
        setGpa(parseFloat(calculatedGpa.toFixed(2)));
        
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'An error occurred while fetching grades');
        setLoading(false);
      }
    };

    fetchGrades();
  }, []);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Get color based on grade status
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return theme.palette.success.main;
      case 'good':
        return theme.palette.primary.main;
      case 'average':
        return theme.palette.warning.main;
      case 'poor':
        return theme.palette.error.main;
      default:
        return theme.palette.grey[500];
    }
  };

  // Get color based on percentage
  const getPercentageColor = (percentage: number) => {
    if (percentage >= 90) return theme.palette.success.main;
    if (percentage >= 80) return theme.palette.primary.main;
    if (percentage >= 70) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
          Loading grades information...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="My Grades"
        subtitle="View your academic performance"
      />

      {error ? (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      ) : (
        <Box>
          {/* GPA and Summary */}
          <Grid container spacing={3} sx={{ mt: 1, mb: 3 }}>
            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  height: '100%',
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                  color: 'white',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" gutterBottom fontWeight="medium" sx={{ opacity: 0.9 }}>
                      Cumulative GPA
                    </Typography>
                    <GradeIcon sx={{ fontSize: 40, opacity: 0.8 }} />
                  </Box>
                  <Typography variant="h2" fontWeight="bold" sx={{ my: 2 }}>
                    {gpa.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Out of 4.0 scale
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  height: '100%',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Average Grade
                    </Typography>
                    <AssessmentIcon color="primary" />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                    <Typography variant="h3" fontWeight="bold" color="primary.main">
                      {(grades.reduce((sum, grade) => sum + grade.percentage, 0) / grades.length).toFixed(1)}%
                    </Typography>
                    <TrendingUpIcon color="success" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Across {grades.length} subjects
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  height: '100%',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Top Subject
                    </Typography>
                    <TrophyIcon color="primary" />
                  </Box>
                  <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mt: 1 }}>
                    {grades.reduce((prev, current) => (prev.percentage > current.percentage) ? prev : current).subject}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <Chip 
                      label={`${grades.reduce((prev, current) => (prev.percentage > current.percentage) ? prev : current).percentage}%`} 
                      color="success" 
                      size="small"
                    />
                    <Typography variant="body2" color="text.secondary">
                      Grade: {grades.reduce((prev, current) => (prev.percentage > current.percentage) ? prev : current).grade}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  height: '100%',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Credit Hours
                    </Typography>
                    <SchoolIcon color="primary" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="primary.main">
                    {grades.reduce((sum, grade) => sum + grade.creditHours, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Total credit hours
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Tabs for different grade views */}
          <Card elevation={2} sx={{ borderRadius: 2 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
              <Tabs 
                value={tabValue} 
                onChange={handleTabChange} 
                aria-label="grades tabs"
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab 
                  label="Current Grades" 
                  icon={<GradeIcon />} 
                  iconPosition="start" 
                  {...a11yProps(0)} 
                />
                <Tab 
                  label="Exam Results" 
                  icon={<AssessmentIcon />} 
                  iconPosition="start" 
                  {...a11yProps(1)} 
                />
                <Tab 
                  label="Grade Breakdown" 
                  icon={<BarChartIcon />} 
                  iconPosition="start" 
                  {...a11yProps(2)} 
                />
              </Tabs>
            </Box>

            {/* Current Grades Tab */}
            <TabPanel value={tabValue} index={0}>
              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>Subject</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Grade</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Percentage</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Credit Hours</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {grades.map((grade, index) => (
                      <TableRow key={index} sx={{ '&:nth-of-type(even)': { backgroundColor: theme.palette.action.hover } }}>
                        <TableCell>
                          <Typography variant="body1" fontWeight="medium">
                            {grade.subject}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={grade.grade}
                            sx={{
                              fontWeight: 'bold',
                              backgroundColor: getPercentageColor(grade.percentage) + '20',
                              color: getPercentageColor(grade.percentage),
                              borderRadius: 1,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body1">{grade.percentage}%</Typography>
                            <LinearProgress
                              variant="determinate"
                              value={grade.percentage}
                              sx={{
                                width: 100,
                                height: 8,
                                borderRadius: 5,
                                backgroundColor: theme.palette.grey[200],
                                '& .MuiLinearProgress-bar': {
                                  backgroundColor: getPercentageColor(grade.percentage),
                                },
                              }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>{grade.creditHours}</TableCell>
                        <TableCell>
                          <Chip
                            label={grade.status.charAt(0).toUpperCase() + grade.status.slice(1)}
                            size="small"
                            sx={{
                              backgroundColor: getStatusColor(grade.status) + '20',
                              color: getStatusColor(grade.status),
                              borderRadius: 1,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </TabPanel>

            {/* Exam Results Tab */}
            <TabPanel value={tabValue} index={1}>
              {examResults.map((exam, examIndex) => (
                <Box key={examIndex} sx={{ mb: 4 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AssessmentIcon color="primary" />
                    {exam.exam} - {exam.date}
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                          <TableCell sx={{ fontWeight: 'bold' }}>Subject</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Marks</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Percentage</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Grade</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {exam.grades.map((grade, gradeIndex) => (
                          <TableRow key={gradeIndex}>
                            <TableCell>{grade.subject}</TableCell>
                            <TableCell>{grade.marks}/{grade.totalMarks}</TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2">{grade.percentage}%</Typography>
                                <LinearProgress
                                  variant="determinate"
                                  value={grade.percentage}
                                  sx={{
                                    width: 80,
                                    height: 6,
                                    borderRadius: 3,
                                    backgroundColor: theme.palette.grey[200],
                                    '& .MuiLinearProgress-bar': {
                                      backgroundColor: getPercentageColor(grade.percentage),
                                    },
                                  }}
                                />
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={grade.grade}
                                size="small"
                                sx={{
                                  fontSize: '0.75rem',
                                  backgroundColor: getPercentageColor(grade.percentage) + '20',
                                  color: getPercentageColor(grade.percentage),
                                  borderRadius: 1,
                                }}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              ))}
            </TabPanel>

            {/* Grade Breakdown Tab */}
            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={3}>
                {grades.map((grade, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Card elevation={1} sx={{ borderRadius: 2, height: '100%' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Typography variant="h6" fontWeight="medium">
                            {grade.subject}
                          </Typography>
                          <Chip
                            label={grade.grade}
                            size="small"
                            sx={{
                              fontWeight: 'bold',
                              backgroundColor: getPercentageColor(grade.percentage) + '20',
                              color: getPercentageColor(grade.percentage),
                              borderRadius: 1,
                            }}
                          />
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Overall: {grade.percentage}% ({grade.creditHours} credit hours)
                        </Typography>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Typography variant="subtitle2" gutterBottom>
                          Component Breakdown
                        </Typography>
                        
                        <Box sx={{ mt: 2 }}>
                          <Box sx={{ mb: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="body2" color="text.secondary">Midterm</Typography>
                              <Typography variant="body2">{grade.midterm}%</Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={grade.midterm}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: theme.palette.grey[200],
                                '& .MuiLinearProgress-bar': {
                                  backgroundColor: getPercentageColor(grade.midterm),
                                },
                              }}
                            />
                          </Box>
                          
                          <Box sx={{ mb: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="body2" color="text.secondary">Final</Typography>
                              <Typography variant="body2">{grade.final}%</Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={grade.final}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: theme.palette.grey[200],
                                '& .MuiLinearProgress-bar': {
                                  backgroundColor: getPercentageColor(grade.final),
                                },
                              }}
                            />
                          </Box>
                          
                          <Box sx={{ mb: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="body2" color="text.secondary">Assignments</Typography>
                              <Typography variant="body2">{grade.assignments}%</Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={grade.assignments}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: theme.palette.grey[200],
                                '& .MuiLinearProgress-bar': {
                                  backgroundColor: getPercentageColor(grade.assignments),
                                },
                              }}
                            />
                          </Box>
                          
                          <Box sx={{ mb: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="body2" color="text.secondary">Quizzes</Typography>
                              <Typography variant="body2">{grade.quizzes}%</Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={grade.quizzes}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: theme.palette.grey[200],
                                '& .MuiLinearProgress-bar': {
                                  backgroundColor: getPercentageColor(grade.quizzes),
                                },
                              }}
                            />
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </TabPanel>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default StudentGrades; 