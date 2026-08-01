import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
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
  SelectChangeEvent
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  CalendarViewDay as CalendarViewDayIcon,
  PieChart as PieChartIcon,
  Cancel as CancelIcon,
  FilterList as FilterIcon,
  Print as PrintIcon,
  CloudDownload as DownloadIcon,
  Refresh as RefreshIcon,
  NotificationsActive as NotificationsIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';

// Mock data for attendance records
const mockClasses = [
  { id: 1, name: 'Grade 10-A' },
  { id: 2, name: 'Grade 9-B' },
  { id: 3, name: 'Grade 11-C' },
  { id: 4, name: 'Grade 12-A' },
  { id: 5, name: 'Grade 8-B' },
];

const mockStudents = [
  { id: 1, name: 'Olivia Johnson', class: 'Grade 10-A', rollNumber: '101' },
  { id: 2, name: 'Ethan Williams', class: 'Grade 9-B', rollNumber: '102' },
  { id: 3, name: 'Sophia Davis', class: 'Grade 11-C', rollNumber: '103' },
  { id: 4, name: 'Noah Brown', class: 'Grade 12-A', rollNumber: '104' },
  { id: 5, name: 'Ava Martinez', class: 'Grade 10-A', rollNumber: '105' },
  { id: 6, name: 'William Clark', class: 'Grade 9-B', rollNumber: '106' },
  { id: 7, name: 'Emma Wilson', class: 'Grade 10-A', rollNumber: '107' },
  { id: 8, name: 'James Taylor', class: 'Grade 10-A', rollNumber: '108' },
  { id: 9, name: 'Charlotte Anderson', class: 'Grade 10-A', rollNumber: '109' },
  { id: 10, name: 'Benjamin Thomas', class: 'Grade 10-A', rollNumber: '110' },
];

// Mock attendance data for the selected class
const mockAttendanceData = [
  { date: '2023-05-01', studentIds: [1, 2, 3, 4, 6, 7, 8, 9], absentIds: [5, 10] },
  { date: '2023-05-02', studentIds: [1, 2, 3, 4, 5, 8, 9, 10], absentIds: [6, 7] },
  { date: '2023-05-03', studentIds: [1, 3, 4, 5, 6, 7, 9, 10], absentIds: [2, 8] },
  { date: '2023-05-04', studentIds: [1, 2, 3, 5, 6, 7, 8, 9, 10], absentIds: [4] },
  { date: '2023-05-05', studentIds: [2, 3, 4, 5, 6, 8, 9, 10], absentIds: [1, 7] },
  { date: '2023-05-08', studentIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], absentIds: [] },
  { date: '2023-05-09', studentIds: [1, 2, 4, 5, 6, 7, 8, 9, 10], absentIds: [3] },
];

// Types
type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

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
      id={`attendance-tabpanel-${index}`}
      aria-labelledby={`attendance-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const Attendance: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [students, setStudents] = useState<typeof mockStudents>([]);

  // Get days of the current month for calendar view
  const daysInMonth = selectedDate
    ? eachDayOfInterval({
        start: startOfMonth(selectedDate),
        end: endOfMonth(selectedDate),
      })
    : [];

  useEffect(() => {
    // Simulate API loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Filter students by class
    if (selectedClass) {
      const filtered = mockStudents.filter(student => student.class === selectedClass);
      setStudents(filtered);
    } else {
      setStudents([]);
    }
  }, [selectedClass]);

  const handleClassChange = (event: SelectChangeEvent<string>) => {
    setSelectedClass(event.target.value);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
  };

  const getStudentAttendance = (studentId: number, date: string) => {
    const record = mockAttendanceData.find(rec => rec.date === date);
    
    if (!record) return null;
    
    if (record.studentIds.includes(studentId)) return 'present';
    if (record.absentIds.includes(studentId)) return 'absent';
    
    return null;
  };

  // Calculate attendance statistics
  const calculateStats = (studentId: number) => {
    let present = 0;
    let absent = 0;
    let total = 0;
    
    mockAttendanceData.forEach(day => {
      if (day.studentIds.includes(studentId)) present++;
      if (day.absentIds.includes(studentId)) absent++;
      total++;
    });
    
    return {
      present,
      absent,
      percentage: total > 0 ? Math.round((present / total) * 100) : 0
    };
  };

  const getDayAttendanceColor = (status: AttendanceStatus | null) => {
    if (!status) return theme.palette.grey[300];
    
    switch (status) {
      case 'present':
        return theme.palette.success.main;
      case 'absent':
        return theme.palette.error.main;
      case 'late':
        return theme.palette.warning.main;
      case 'excused':
        return theme.palette.info.main;
      default:
        return theme.palette.grey[300];
    }
  };

  if (loading) {
    return <Loading message="Loading attendance data..." />;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <PageHeader
          title="Attendance Management"
          subtitle="Track and manage student attendance"
        />
        <Button
          variant="contained"
          color="primary"
          startIcon={<NotificationsIcon />}
          size="medium"
          sx={{ borderRadius: 2 }}
        >
          Send Attendance Alerts
        </Button>
      </Box>

      <Card elevation={3} sx={{ borderRadius: 2, overflow: 'hidden', mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="attendance tabs"
            sx={{
              '& .MuiTab-root': {
                minHeight: 64,
                textTransform: 'none',
                fontSize: '0.9rem',
              }
            }}
          >
            <Tab 
              icon={<CalendarViewDayIcon />} 
              label="Daily Attendance" 
              iconPosition="start"
            />
            <Tab 
              icon={<CalendarIcon />} 
              label="Monthly View" 
              iconPosition="start"
            />
            <Tab 
              icon={<PieChartIcon />} 
              label="Attendance Reports" 
              iconPosition="start"
            />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Select Date"
                    value={selectedDate}
                    onChange={handleDateChange}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: 'outlined'
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} md={4}>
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
                      <em>Select a class</em>
                    </MenuItem>
                    {mockClasses.map((cls) => (
                      <MenuItem key={cls.id} value={cls.name}>
                        {cls.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box display="flex" gap={1}>
                  <Button
                    variant="outlined"
                    startIcon={<FilterIcon />}
                    fullWidth
                  >
                    Filters
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    fullWidth
                  >
                    Refresh
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {selectedClass ? (
            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead sx={{ bgcolor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)' }}>
                  <TableRow>
                    <TableCell width="5%">#</TableCell>
                    <TableCell width="30%">Student Name</TableCell>
                    <TableCell width="10%">Roll No</TableCell>
                    <TableCell width="15%" align="center">Status</TableCell>
                    <TableCell width="40%">Remarks</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student, index) => {
                    const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
                    const status = getStudentAttendance(student.id, selectedDateStr);
                    
                    return (
                      <TableRow key={student.id} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>{student.rollNumber}</TableCell>
                        <TableCell align="center">
                          {selectedDate && (
                            <Box display="flex" justifyContent="center" gap={1}>
                              <Chip
                                size="small"
                                label={status === 'present' ? 'Present' : status === 'absent' ? 'Absent' : 'N/A'}
                                color={status === 'present' ? 'success' : status === 'absent' ? 'error' : 'default'}
                              />
                            </Box>
                          )}
                        </TableCell>
                        <TableCell>
                          <TextField
                            variant="outlined"
                            size="small"
                            placeholder="Add remarks (optional)"
                            fullWidth
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {students.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                        <Typography variant="body1" color="textSecondary">
                          No students found in this class
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box display="flex" justifyContent="center" alignItems="center" sx={{ py: 8 }}>
              <Typography variant="h6" color="textSecondary">
                Please select a class to view attendance
              </Typography>
            </Box>
          )}

          {selectedClass && students.length > 0 && (
            <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<PrintIcon />}
              >
                Print
              </Button>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<DownloadIcon />}
              >
                Export
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={<CheckCircleIcon />}
              >
                Save Attendance
              </Button>
            </Box>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Select Month"
                    value={selectedDate}
                    onChange={handleDateChange}
                    views={['year', 'month']}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: 'outlined'
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} md={4}>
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
                      <em>Select a class</em>
                    </MenuItem>
                    {mockClasses.map((cls) => (
                      <MenuItem key={cls.id} value={cls.name}>
                        {cls.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>

          {selectedClass && (
            <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 500, overflow: 'auto' }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: '5%', minWidth: 50 }}>#</TableCell>
                    <TableCell sx={{ width: '15%', minWidth: 150 }}>Student Name</TableCell>
                    <TableCell sx={{ width: '5%', minWidth: 80 }}>Roll No</TableCell>
                    {daysInMonth.map((day) => (
                      <TableCell 
                        key={day.toString()} 
                        align="center"
                        sx={{ 
                          width: 40, 
                          minWidth: 40,
                          p: 1,
                          bgcolor: day.getDay() === 0 || day.getDay() === 6 
                            ? theme.palette.grey[200] 
                            : 'inherit'
                        }}
                      >
                        <Typography variant="caption" display="block">
                          {format(day, 'd')}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {format(day, 'E')}
                        </Typography>
                      </TableCell>
                    ))}
                    <TableCell align="center" sx={{ width: '10%', minWidth: 100 }}>Present</TableCell>
                    <TableCell align="center" sx={{ width: '10%', minWidth: 100 }}>Absent</TableCell>
                    <TableCell align="center" sx={{ width: '10%', minWidth: 100 }}>Percentage</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student, index) => {
                    const stats = calculateStats(student.id);
                    
                    return (
                      <TableRow key={student.id} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>{student.rollNumber}</TableCell>
                        {daysInMonth.map((day) => {
                          const dateStr = format(day, 'yyyy-MM-dd');
                          const status = getStudentAttendance(student.id, dateStr);
                          const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                          
                          return (
                            <TableCell 
                              key={day.toString()} 
                              align="center"
                              sx={{ 
                                p: 0.5,
                                bgcolor: isWeekend ? theme.palette.grey[200] : 'inherit'
                              }}
                            >
                              {!isWeekend && (
                                <Box 
                                  sx={{ 
                                    width: 20, 
                                    height: 20, 
                                    borderRadius: '50%', 
                                    bgcolor: getDayAttendanceColor(status),
                                    mx: 'auto',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                >
                                  {status === 'present' && (
                                    <CheckCircleIcon sx={{ color: '#fff', fontSize: 16 }} />
                                  )}
                                  {status === 'absent' && (
                                    <CancelIcon sx={{ color: '#fff', fontSize: 16 }} />
                                  )}
                                </Box>
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell align="center">
                          <Chip 
                            label={stats.present} 
                            size="small" 
                            color="success"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={stats.absent} 
                            size="small" 
                            color="error"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={`${stats.percentage}%`} 
                            size="small"
                            color={
                              stats.percentage >= 90 ? 'success' :
                              stats.percentage >= 75 ? 'primary' :
                              stats.percentage >= 60 ? 'warning' : 'error'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6">
              Attendance Reports & Statistics
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
              Generate comprehensive attendance reports and analytics
            </Typography>
            
            <Grid container spacing={4} justifyContent="center">
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%', p: 3, textAlign: 'left' }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Class-wise Reports
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" paragraph>
                    Generate attendance reports for entire classes.
                  </Typography>
                  <Button variant="outlined" fullWidth>
                    Generate Report
                  </Button>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%', p: 3, textAlign: 'left' }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Student-wise Reports
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" paragraph>
                    Generate attendance reports for individual students.
                  </Typography>
                  <Button variant="outlined" fullWidth>
                    Generate Report
                  </Button>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%', p: 3, textAlign: 'left' }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Date Range Reports
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" paragraph>
                    Generate attendance reports for custom date ranges.
                  </Typography>
                  <Button variant="outlined" fullWidth>
                    Generate Report
                  </Button>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom>Attendance Analytics</Typography>
          
          <Box mt={3}>
            <Grid container spacing={4} justifyContent="center">
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%', p: 3, textAlign: 'left' }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Class Attendance Rate
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color="secondary" gutterBottom>
                    87%
                  </Typography>
                  <Box mt={2}>
                    <Typography variant="body2" color="text.secondary">
                      Average attendance this semester
                    </Typography>
                  </Box>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%', p: 3, textAlign: 'left' }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Attendance Trend
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color="success.main" gutterBottom>
                    +2.5%
                  </Typography>
                  <Box mt={2}>
                    <Typography variant="body2" color="text.secondary">
                      Improvement from last month
                    </Typography>
                  </Box>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card sx={{ height: '100%', p: 3, textAlign: 'left' }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Perfect Attendance
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color="primary" gutterBottom>
                    12
                  </Typography>
                  <Box mt={2}>
                    <Typography variant="body2" color="text.secondary">
                      Students with 100% attendance
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            </Grid>
          </Box>
          
          {/* More analytics content here */}
        </TabPanel>
      </Card>
    </Box>
  );
};

export default Attendance; 