// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';

// Mock data for classes
const mockClasses = [
  { id: 1, name: 'Class 10-A', subject: 'Mathematics' },
  { id: 2, name: 'Class 11-B', subject: 'Mathematics' },
  { id: 3, name: 'Class 9-C', subject: 'Mathematics' },
  { id: 4, name: 'Class 12-A', subject: 'Mathematics' },
];

// Mock data for students with grades
const mockStudentsWithGrades = [
  {
    id: 1,
    name: 'Olivia Johnson',
    rollNumber: '101',
    class: 'Class 10-A',
    assessments: [
      { id: 1, name: 'Quiz 1', marks: 18, maxMarks: 20, grade: 'A', date: '2023-11-05' },
      { id: 2, name: 'Mid-term', marks: 42, maxMarks: 50, grade: 'B+', date: '2023-11-15' },
      { id: 3, name: 'Assignment 1', marks: 25, maxMarks: 30, grade: 'A-', date: '2023-11-22' },
      { id: 4, name: 'Quiz 2', marks: 17, maxMarks: 20, grade: 'A-', date: '2023-12-01' },
    ],
  },
  {
    id: 2,
    name: 'Ethan Williams',
    rollNumber: '102',
    class: 'Class 10-A',
    assessments: [
      { id: 1, name: 'Quiz 1', marks: 15, maxMarks: 20, grade: 'B', date: '2023-11-05' },
      { id: 2, name: 'Mid-term', marks: 38, maxMarks: 50, grade: 'C+', date: '2023-11-15' },
      { id: 3, name: 'Assignment 1', marks: 22, maxMarks: 30, grade: 'B', date: '2023-11-22' },
      { id: 4, name: 'Quiz 2', marks: 16, maxMarks: 20, grade: 'B', date: '2023-12-01' },
    ],
  },
  {
    id: 3,
    name: 'Sophia Davis',
    rollNumber: '103',
    class: 'Class 10-A',
    assessments: [
      { id: 1, name: 'Quiz 1', marks: 19, maxMarks: 20, grade: 'A+', date: '2023-11-05' },
      { id: 2, name: 'Mid-term', marks: 45, maxMarks: 50, grade: 'A', date: '2023-11-15' },
      { id: 3, name: 'Assignment 1', marks: 27, maxMarks: 30, grade: 'A', date: '2023-11-22' },
      { id: 4, name: 'Quiz 2', marks: 18, maxMarks: 20, grade: 'A', date: '2023-12-01' },
    ],
  },
  {
    id: 4,
    name: 'Noah Brown',
    rollNumber: '104',
    class: 'Class 11-B',
    assessments: [
      { id: 1, name: 'Quiz 1', marks: 17, maxMarks: 20, grade: 'A-', date: '2023-11-06' },
      { id: 2, name: 'Mid-term', marks: 43, maxMarks: 50, grade: 'B+', date: '2023-11-16' },
      { id: 3, name: 'Assignment 1', marks: 26, maxMarks: 30, grade: 'A-', date: '2023-11-23' },
    ],
  },
  {
    id: 5,
    name: 'Ava Martinez',
    rollNumber: '105',
    class: 'Class 11-B',
    assessments: [
      { id: 1, name: 'Quiz 1', marks: 16, maxMarks: 20, grade: 'B+', date: '2023-11-06' },
      { id: 2, name: 'Mid-term', marks: 40, maxMarks: 50, grade: 'B', date: '2023-11-16' },
      { id: 3, name: 'Assignment 1', marks: 24, maxMarks: 30, grade: 'B', date: '2023-11-23' },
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
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </Box>
  );
};

const a11yProps = (index: number) => {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
};

const TeacherGrades: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  
  const queryParams = new URLSearchParams(location.search);
  const classIdParam = queryParams.get('class');
  
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [selectedClass, setSelectedClass] = useState<string>(classIdParam || '');
  const [filteredStudents, setFilteredStudents] = useState<typeof mockStudentsWithGrades>([]);
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [editedGrades, setEditedGrades] = useState<Record<string, number>>({});

  useEffect(() => {
    // Simulate API loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (selectedClass) {
      const classObj = mockClasses.find(c => c.id.toString() === selectedClass);
      if (classObj) {
        const students = mockStudentsWithGrades.filter(student => student.class === classObj.name);
        setFilteredStudents(students);
      } else {
        setFilteredStudents([]);
      }
    } else {
      setFilteredStudents([]);
    }
  }, [selectedClass]);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleClassChange = (event: SelectChangeEvent) => {
    const classId = event.target.value;
    setSelectedClass(classId);
    
    // Update URL query parameter
    if (classId) {
      navigate(`/teacher/grades?class=${classId}`);
    } else {
      navigate('/teacher/grades');
    }
  };

  const toggleEditMode = (studentId: number, assessmentId: number) => {
    const key = `${studentId}-${assessmentId}`;
    setEditMode((prev: Record<string, boolean>) => ({
      ...prev,
      [key]: !prev[key],
    }));

    // Initialize edited value with current value
    if (!editMode[key]) {
      const student = filteredStudents.find((s: typeof mockStudentsWithGrades[0]) => s.id === studentId);
      if (student) {
        const assessment = student.assessments.find((a: typeof student.assessments[0]) => a.id === assessmentId);
        if (assessment) {
          setEditedGrades((prev: Record<string, number>) => ({
            ...prev,
            [key]: assessment.marks,
          }));
        }
      }
    }
  };

  const handleGradeChange = (key: string, value: number) => {
    setEditedGrades((prev: Record<string, number>) => ({
      ...prev,
      [key]: value,
    }));
  };

  const saveGrade = (studentId: number, assessmentId: number) => {
    const key = `${studentId}-${assessmentId}`;
    
    // In a real app, this would make an API call to update the grade
    console.log('Saving grade:', {
      studentId,
      assessmentId,
      newMarks: editedGrades[key],
    });
    
    // Turn off edit mode
    setEditMode((prev: Record<string, boolean>) => ({
      ...prev,
      [key]: false,
    }));

    // For demo purposes, we'd update the local state to reflect the changes
    // In a real app, you would update the state based on API response
  };

  const calculateOverallGrade = (assessments: typeof mockStudentsWithGrades[0]['assessments']) => {
    if (assessments.length === 0) return 'N/A';
    
    const totalMarks = assessments.reduce((sum, assessment) => sum + assessment.marks, 0);
    const totalMaxMarks = assessments.reduce((sum, assessment) => sum + assessment.maxMarks, 0);
    
    const percentage = (totalMarks / totalMaxMarks) * 100;
    
    if (percentage >= 90) return 'A+';
    if (percentage >= 85) return 'A';
    if (percentage >= 80) return 'A-';
    if (percentage >= 75) return 'B+';
    if (percentage >= 70) return 'B';
    if (percentage >= 65) return 'B-';
    if (percentage >= 60) return 'C+';
    if (percentage >= 55) return 'C';
    if (percentage >= 50) return 'C-';
    if (percentage >= 45) return 'D+';
    if (percentage >= 40) return 'D';
    return 'F';
  };

  const getGradeColor = (grade: string) => {
    switch (grade[0]) {
      case 'A':
        return theme.palette.success.main;
      case 'B':
        return theme.palette.info.main;
      case 'C':
        return theme.palette.warning.main;
      case 'D':
      case 'F':
        return theme.palette.error.main;
      default:
        return theme.palette.text.primary;
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <Box>
      <PageHeader
        title="Grade Management"
        subtitle="View and manage student grades"
      />

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel id="class-select-label">Select Class</InputLabel>
              <Select
                labelId="class-select-label"
                id="class-select"
                value={selectedClass}
                label="Select Class"
                onChange={handleClassChange}
              >
                <MenuItem value="">
                  <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select a class</Typography>
                </MenuItem>
                {mockClasses.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id.toString()}>
                    {cls.name} - {cls.subject}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              disabled={!selectedClass}
              sx={{ mb: { xs: 1, md: 0 } }}
            >
              Add New Assessment
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {selectedClass ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper sx={{ width: '100%', mb: 4 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs 
                value={tabValue} 
                onChange={handleTabChange} 
                aria-label="grade management tabs"
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab label="Individual Assessments" {...a11yProps(0)} />
                <Tab label="Overall Performance" {...a11yProps(1)} />
                <Tab label="Grade Statistics" {...a11yProps(2)} />
              </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student Name</TableCell>
                      <TableCell>Roll No.</TableCell>
                      {filteredStudents.length > 0 && filteredStudents[0].assessments.map((assessment: typeof mockStudentsWithGrades[0]['assessments'][0]) => (
                        <TableCell key={assessment.id}>
                          {assessment.name}
                          <Typography component="span" variant="body2">
                            <Box component="span" display="block" />
                          </Typography>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStudents.map((student: typeof mockStudentsWithGrades[0]) => (
                      <TableRow key={student.id}>
                        <TableCell component="th" scope="row">
                          {student.name}
                        </TableCell>
                        <TableCell>{student.rollNumber}</TableCell>
                        {student.assessments.map((assessment: typeof mockStudentsWithGrades[0]['assessments'][0]) => {
                          const key = `${student.id}-${assessment.id}`;
                          const isEditing = editMode[key] || false;
                          
                          return (
                            <TableCell key={assessment.id}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {isEditing ? (
                                  <TextField
                                    type="number"
                                    size="small"
                                    value={editedGrades[key]}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleGradeChange(key, Number(e.target.value))}
                                    InputProps={{
                                      endAdornment: (
                                        <InputAdornment position="end">
                                          /{assessment.maxMarks}
                                        </InputAdornment>
                                      ),
                                    }}
                                    sx={{ width: '100px' }}
                                  />
                                ) : (
                                  <Typography 
                                    component="span"
                                    sx={{ 
                                      color: getGradeColor(assessment.grade),
                                      fontWeight: 'medium',
                                    }}
                                  >
                                    {assessment.marks}/{assessment.maxMarks} ({assessment.grade})
                                  </Typography>
                                )}
                                <IconButton
                                  size="small"
                                  onClick={() => isEditing ? saveGrade(student.id, assessment.id) : toggleEditMode(student.id, assessment.id)}
                                  sx={{ ml: 1 }}
                                >
                                  {isEditing ? <SaveIcon fontSize="small" /> : <EditIcon fontSize="small" />}
                                </IconButton>
                              </Box>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Student Name</TableCell>
                      <TableCell>Roll No.</TableCell>
                      <TableCell>Total Marks</TableCell>
                      <TableCell>Percentage</TableCell>
                      <TableCell>Grade</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStudents.map((student: typeof mockStudentsWithGrades[0]) => {
                      const totalMarks = student.assessments.reduce((sum: number, assessment: typeof mockStudentsWithGrades[0]['assessments'][0]) => sum + assessment.marks, 0);
                      const totalMaxMarks = student.assessments.reduce((sum: number, assessment: typeof mockStudentsWithGrades[0]['assessments'][0]) => sum + assessment.maxMarks, 0);
                      const percentage = ((totalMarks / totalMaxMarks) * 100).toFixed(2);
                      const overallGrade = calculateOverallGrade(student.assessments);
                      
                      return (
                        <TableRow key={student.id}>
                          <TableCell component="th" scope="row">
                            {student.name}
                          </TableCell>
                          <TableCell>{student.rollNumber}</TableCell>
                          <TableCell>{totalMarks}/{totalMaxMarks}</TableCell>
                          <TableCell>{percentage}%</TableCell>
                          <TableCell>
                            <Typography 
                              component="span"
                              sx={{ 
                                color: getGradeColor(overallGrade),
                                fontWeight: 'bold',
                              }}
                            >
                              {overallGrade}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </TabPanel>
            <TabPanel value={tabValue} index={2}>
              <Box sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Coming Soon
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Grade statistics and analytics will be available in a future update.
                </Typography>
              </Box>
            </TabPanel>
          </Paper>
        </motion.div>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <AssessmentIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.7, mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Class Selected
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please select a class to view and manage grades.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default TeacherGrades; 