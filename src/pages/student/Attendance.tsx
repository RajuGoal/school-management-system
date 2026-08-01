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
  IconButton,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  useTheme,
  ThemeProvider,
  createTheme,
  responsiveFontSizes,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  EventAvailable as PresentIcon,
  EventBusy as AbsentIcon,
  AccessTime as LateIcon,
  DateRange as DateRangeIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import api from '../../services/api';
import { format, parseISO, isValid } from 'date-fns';

// Define attendance record type
interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent' | 'late';
  subject?: string;
  classTime?: string;
  reason?: string;
}

// Define attendance stats type
interface AttendanceStats {
  present: number;
  absent: number;
  late: number;
  total: number;
  percentage: number;
}

// Mock data for attendance records (in a real app, this would come from the API)
const mockAttendanceRecords: AttendanceRecord[] = [
  { 
    date: '2023-11-01', 
    status: 'present', 
    subject: 'Mathematics', 
    classTime: '09:00 AM - 10:30 AM'
  },
  { 
    date: '2023-11-02', 
    status: 'present', 
    subject: 'Science', 
    classTime: '11:00 AM - 12:30 PM'
  },
  { 
    date: '2023-11-03', 
    status: 'absent', 
    subject: 'History', 
    classTime: '09:00 AM - 10:30 AM',
    reason: 'Medical appointment'
  },
  { 
    date: '2023-11-06', 
    status: 'present', 
    subject: 'English', 
    classTime: '01:00 PM - 02:30 PM'
  },
  { 
    date: '2023-11-07', 
    status: 'late', 
    subject: 'Physics', 
    classTime: '09:00 AM - 10:30 AM',
    reason: 'Traffic delay'
  },
  { 
    date: '2023-11-08', 
    status: 'present', 
    subject: 'Chemistry', 
    classTime: '11:00 AM - 12:30 PM'
  },
  { 
    date: '2023-11-09', 
    status: 'present', 
    subject: 'Mathematics', 
    classTime: '09:00 AM - 10:30 AM'
  },
  { 
    date: '2023-11-10', 
    status: 'absent', 
    subject: 'Computer Science', 
    classTime: '01:00 PM - 02:30 PM',
    reason: 'Family emergency'
  },
  { 
    date: '2023-11-13', 
    status: 'present', 
    subject: 'English', 
    classTime: '11:00 AM - 12:30 PM'
  },
  { 
    date: '2023-11-14', 
    status: 'present', 
    subject: 'Physics', 
    classTime: '09:00 AM - 10:30 AM'
  },
];

const StudentAttendance: React.FC = () => {
  const theme = useTheme();
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats>({
    present: 0,
    absent: 0,
    late: 0,
    total: 0,
    percentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    // In a real app, fetch attendance data from the backend
    const fetchAttendanceData = async () => {
      try {
        // For demo purposes, we'll use mock data
        // const response = await api.get('/student/attendance');
        // if (response.success) {
        //   setAttendanceData(response.data.records);
        //   setAttendanceStats(response.data.stats);
        // } else {
        //   setError(response.error || 'Failed to load attendance data');
        // }

        // Using mock data for now
        setAttendanceData(mockAttendanceRecords);
        
        // Calculate attendance stats from mock data
        const total = mockAttendanceRecords.length;
        const present = mockAttendanceRecords.filter(record => record.status === 'present').length;
        const absent = mockAttendanceRecords.filter(record => record.status === 'absent').length;
        const late = mockAttendanceRecords.filter(record => record.status === 'late').length;
        
        setAttendanceStats({
          present,
          absent,
          late,
          total,
          percentage: Math.round((present / total) * 100),
        });
        
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'An error occurred while fetching attendance data');
        setLoading(false);
      }
    };

    fetchAttendanceData();
  }, []);

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (isValid(date)) {
        return format(date, 'MMM dd, yyyy');
      }
      return 'Invalid date';
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Filter records based on search term and status filter
  const filteredRecords = attendanceData.filter(record => {
    const matchesSearch = 
      record.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      formatDate(record.date).toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      record.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
          Loading attendance information...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="My Attendance"
        subtitle="Track your class attendance records"
      />

      {error ? (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      ) : (
        <Box>
          {/* Attendance Summary */}
          <Grid container spacing={3} sx={{ mt: 1, mb: 4 }}>
            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  borderLeft: `4px solid ${theme.palette.primary.main}`,
                  height: '100%'
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Overall Attendance
                    </Typography>
                    <CalendarIcon color="primary" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="primary">
                    {attendanceStats.percentage}%
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={attendanceStats.percentage} 
                    sx={{ 
                      height: 10, 
                      borderRadius: 5, 
                      mt: 1, 
                      mb: 2,
                      backgroundColor: theme.palette.grey[200]
                    }} 
                    color={
                      attendanceStats.percentage >= 90 
                        ? "success" 
                        : attendanceStats.percentage >= 75 
                          ? "primary" 
                          : "error"
                    }
                  />
                  <Typography variant="body2" color="text.secondary">
                    Based on {attendanceStats.total} total classes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  borderLeft: `4px solid ${theme.palette.success.main}`,
                  height: '100%'
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Present
                    </Typography>
                    <PresentIcon color="success" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="success.main">
                    {attendanceStats.present}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    {Math.round((attendanceStats.present / attendanceStats.total) * 100)}% of total classes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  borderLeft: `4px solid ${theme.palette.error.main}`,
                  height: '100%'
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Absent
                    </Typography>
                    <AbsentIcon color="error" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="error.main">
                    {attendanceStats.absent}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    {Math.round((attendanceStats.absent / attendanceStats.total) * 100)}% of total classes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  borderLeft: `4px solid ${theme.palette.warning.main}`,
                  height: '100%'
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Late
                    </Typography>
                    <LateIcon color="warning" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="warning.main">
                    {attendanceStats.late}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    {Math.round((attendanceStats.late / attendanceStats.total) * 100)}% of total classes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Attendance Records */}
          <Card elevation={2} sx={{ borderRadius: 2, mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DateRangeIcon color="primary" />
                Attendance History
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              {/* Filters */}
              <Box sx={{ display: 'flex', gap: 2, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
                <TextField
                  placeholder="Search by subject or date"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ flexGrow: 1 }}
                />
                
                <FormControl variant="outlined" size="small" sx={{ minWidth: 150 }}>
                  <InputLabel id="status-filter-label">Status</InputLabel>
                  <Select
                    labelId="status-filter-label"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Status"
                    startAdornment={
                      <InputAdornment position="start">
                        <FilterIcon fontSize="small" />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="present">Present</MenuItem>
                    <MenuItem value="absent">Absent</MenuItem>
                    <MenuItem value="late">Late</MenuItem>
                  </Select>
                </FormControl>
                
                <IconButton 
                  color="primary" 
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                  }}
                  sx={{ height: 40, width: 40 }}
                >
                  <RefreshIcon />
                </IconButton>
              </Box>
              
              {/* Table */}
              <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2 }}>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: theme.palette.grey[50] }}>
                      <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Subject</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Remarks</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                          <Typography variant="body1" color="text.secondary">
                            No attendance records found.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((record, index) => (
                        <TableRow key={index} sx={{ '&:nth-of-type(even)': { backgroundColor: theme.palette.grey[50] } }}>
                          <TableCell>{formatDate(record.date)}</TableCell>
                          <TableCell>{record.subject || 'N/A'}</TableCell>
                          <TableCell>{record.classTime || 'N/A'}</TableCell>
                          <TableCell>
                            {record.status === 'present' && (
                              <Chip
                                icon={<CheckCircleIcon />}
                                label="Present"
                                color="success"
                                size="small"
                                variant="outlined"
                              />
                            )}
                            {record.status === 'absent' && (
                              <Chip
                                icon={<CancelIcon />}
                                label="Absent"
                                color="error"
                                size="small"
                                variant="outlined"
                              />
                            )}
                            {record.status === 'late' && (
                              <Chip
                                icon={<ScheduleIcon />}
                                label="Late"
                                color="warning"
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </TableCell>
                          <TableCell>{record.reason || '-'}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default StudentAttendance; 