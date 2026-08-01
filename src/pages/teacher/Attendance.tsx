// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Check as CheckIcon,
  Close as CloseIcon,
  Warning as WarningIcon,
  AccessTime as AccessTimeIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Mock data for classes
const mockClasses = [
  { id: 1, name: 'Class 10-A', subject: 'Mathematics' },
  { id: 2, name: 'Class 11-B', subject: 'Mathematics' },
  { id: 3, name: 'Class 9-C', subject: 'Mathematics' },
  { id: 4, name: 'Class 12-A', subject: 'Mathematics' },
];

// Mock data for students
const mockStudents = [
  { id: 1, name: 'Olivia Johnson', rollNumber: '101', class: 'Class 10-A' },
  { id: 2, name: 'Ethan Williams', rollNumber: '102', class: 'Class 10-A' },
  { id: 3, name: 'Sophia Davis', rollNumber: '103', class: 'Class 10-A' },
  { id: 4, name: 'Noah Brown', rollNumber: '104', class: 'Class 11-B' },
  { id: 5, name: 'Ava Martinez', rollNumber: '105', class: 'Class 11-B' },
  { id: 6, name: 'William Clark', rollNumber: '106', class: 'Class 9-C' },
  { id: 7, name: 'Emma Rodriguez', rollNumber: '107', class: 'Class 9-C' },
  { id: 8, name: 'James Smith', rollNumber: '108', class: 'Class 12-A' },
];

type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

const TeacherAttendance: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  
  const queryParams = new URLSearchParams(location.search);
  const classIdParam = queryParams.get('class');
  
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<string>(classIdParam || '');
  const [attendanceDate, setAttendanceDate] = useState<Date | null>(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState<Record<number, AttendanceStatus>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [filteredStudents, setFilteredStudents] = useState<typeof mockStudents>([]);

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
        const students = mockStudents.filter(student => student.class === classObj.name);
        setFilteredStudents(students);
        
        // Initialize attendance records for these students if not already set
        const newAttendanceRecords = { ...attendanceRecords };
        students.forEach(student => {
          if (!newAttendanceRecords[student.id]) {
            newAttendanceRecords[student.id] = 'present';
          }
        });
        setAttendanceRecords(newAttendanceRecords);
      } else {
        setFilteredStudents([]);
      }
    } else {
      setFilteredStudents([]);
    }
  }, [selectedClass]);

  const handleClassChange = (event: SelectChangeEvent) => {
    const classId = event.target.value;
    setSelectedClass(classId);
    
    // Update URL query parameter
    if (classId) {
      navigate(`/teacher/attendance?class=${classId}`);
    } else {
      navigate('/teacher/attendance');
    }
  };

  const handleStatusChange = (studentId: number, status: AttendanceStatus) => {
    setAttendanceRecords((prev: Record<number, AttendanceStatus>) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSaveAttendance = () => {
    // In a real app, this would make an API call to save the attendance records
    console.log('Saving attendance for class:', selectedClass);
    console.log('Date:', attendanceDate);
    console.log('Attendance records:', attendanceRecords);
    
    // Show success message
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  const getStatusIcon = (status: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return <CheckIcon fontSize="small" />;
      case 'absent':
        return <CloseIcon fontSize="small" />;
      case 'late':
        return <AccessTimeIcon fontSize="small" />;
      case 'leave':
        return <WarningIcon fontSize="small" />;
      default:
        return <CheckIcon fontSize="small" />;
    }
  };

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return 'success';
      case 'absent':
        return 'error';
      case 'late':
        return 'warning';
      case 'leave':
        return 'info';
      default:
        return 'default';
    }
  };

  if (loading) {
    return <Loading message="Loading attendance data..." />;
  }

  return (
    <Box>
      <PageHeader
        title="Attendance"
        subtitle="Take and manage attendance for your classes"
      />

      {saveSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Attendance records saved successfully!
        </Alert>
      )}

      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={6}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label="Select Date"
              value={attendanceDate}
              onChange={(date: Date | null) => setAttendanceDate(date)}
              slotProps={{
                textField: {
                  fullWidth: true,
                  variant: 'outlined'
                }
              }}
            />
          </LocalizationProvider>
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth variant="outlined">
            <InputLabel id="class-select-label">Select Class</InputLabel>
            <Select
              labelId="class-select-label"
              id="class-select"
              value={selectedClass}
              onChange={handleClassChange}
              label="Select Class"
            >
              <MenuItem value="">
                <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select a class</Typography>
              </MenuItem>
              {mockClasses.map((classItem) => (
                <MenuItem key={classItem.id} value={classItem.id.toString()}>
                  {classItem.name} - {classItem.subject}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {!selectedClass ? (
        <Paper elevation={2} sx={{ p: 3, borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Please select a class to take attendance
          </Typography>
        </Paper>
      ) : filteredStudents.length === 0 ? (
        <Paper elevation={2} sx={{ p: 3, borderRadius: 2, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No students found in this class
          </Typography>
        </Paper>
      ) : (
        <Paper elevation={2} sx={{ borderRadius: 2 }}>
          <Box p={2} bgcolor={theme.palette.primary.main} color={theme.palette.primary.contrastText}>
            <Typography variant="h6">
              {mockClasses.find(c => c.id.toString() === selectedClass)?.name} Attendance
            </Typography>
            <Typography variant="subtitle2">
              {attendanceDate ? format(attendanceDate, 'EEEE, MMMM d, yyyy') : 'Select a date'}
            </Typography>
          </Box>
          
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Roll No</TableCell>
                  <TableCell>Student Name</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredStudents.map((student: typeof mockStudents[0]) => (
                  <TableRow
                    key={student.id}
                    component={motion.tr}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    hover
                  >
                    <TableCell>{student.rollNumber}</TableCell>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={attendanceRecords[student.id] || 'present'}
                        color={getStatusColor(attendanceRecords[student.id] || 'present')}
                        size="small"
                        icon={getStatusIcon(attendanceRecords[student.id] || 'present')}
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <IconButton
                          size="small"
                          color={attendanceRecords[student.id] === 'present' ? 'success' : 'default'}
                          onClick={() => handleStatusChange(student.id, 'present')}
                        >
                          <CheckIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color={attendanceRecords[student.id] === 'absent' ? 'error' : 'default'}
                          onClick={() => handleStatusChange(student.id, 'absent')}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color={attendanceRecords[student.id] === 'late' ? 'warning' : 'default'}
                          onClick={() => handleStatusChange(student.id, 'late')}
                        >
                          <AccessTimeIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color={attendanceRecords[student.id] === 'leave' ? 'info' : 'default'}
                          onClick={() => handleStatusChange(student.id, 'leave')}
                        >
                          <WarningIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          <Box p={2} display="flex" justifyContent="flex-end">
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSaveAttendance}
              disabled={filteredStudents.length === 0 || !attendanceDate}
            >
              Save Attendance
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default TeacherAttendance; 