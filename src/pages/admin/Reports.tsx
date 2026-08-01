// @ts-ignore
import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Typography,
  Paper,
  TextField,
  SelectChangeEvent,
  Tabs,
  Tab,
  Chip,
  Autocomplete,
  CircularProgress,
  Alert,
  IconButton,
  Stack,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  BarChart as BarChartIcon,
  CalendarToday as CalendarIcon,
  Print as PrintIcon,
  CloudDownload as DownloadIcon,
  Assessment as AssessmentIcon,
  Timeline as TimelineIcon,
  PersonOutline as PersonIcon,
  AttachMoney as MoneyIcon,
  School as SchoolIcon,
  Info as InfoIcon,
  FilePresent as FileIcon,
  Refresh as RefreshIcon,
  Bookmark as BookmarkIcon,
  TableChart as TableChartIcon,
  Lock as LockIcon,
  DateRange as DateRangeIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import PageHeader from '../../components/common/PageHeader';
import { blue, green, orange, red, purple, indigo } from '@mui/material/colors';

// Mock data for report types with more options
const reportTypes = [
  { 
    id: 'attendance', 
    name: 'Attendance Report', 
    icon: <CalendarIcon sx={{ color: blue[500] }} />,
    description: 'Track student attendance patterns, absences, and tardiness',
    formats: ['PDF', 'Excel', 'CSV']
  },
  { 
    id: 'academic', 
    name: 'Academic Performance', 
    icon: <BarChartIcon sx={{ color: green[500] }} />,
    description: 'Analyze test scores, grades and overall academic progress',
    formats: ['PDF', 'Excel', 'Interactive']
  },
  { 
    id: 'financial', 
    name: 'Financial Summary', 
    icon: <MoneyIcon sx={{ color: orange[500] }} />,
    description: 'Overview of fees collection, expenses and financial metrics',
    formats: ['PDF', 'Excel']
  },
  { 
    id: 'student', 
    name: 'Student Demographics', 
    icon: <PersonIcon sx={{ color: purple[500] }} />,
    description: 'Analyze student population by gender, age, grade and more',
    formats: ['PDF', 'Excel', 'Interactive']
  },
  { 
    id: 'teacher', 
    name: 'Teacher Performance', 
    icon: <SchoolIcon sx={{ color: red[500] }} />,
    description: 'Evaluate teaching effectiveness and student outcomes',
    formats: ['PDF', 'Confidential']
  },
  { 
    id: 'trend', 
    name: 'Trend Analysis', 
    icon: <TimelineIcon sx={{ color: indigo[500] }} />,
    description: 'Long-term trends in academic performance and attendance',
    formats: ['PDF', 'Interactive']
  },
];

// Mock class data using the real class model structure
const mockClasses = [
  { _id: '1', name: 'Grade 10-A', grade: 10, section: 'A', classTeacher: 'John Smith' },
  { _id: '2', name: 'Grade 9-B', grade: 9, section: 'B', classTeacher: 'Emily Johnson' },
  { _id: '3', name: 'Grade 11-C', grade: 11, section: 'C', classTeacher: 'Robert Williams' },
  { _id: '4', name: 'Grade 12-A', grade: 12, section: 'A', classTeacher: 'Sarah Davis' },
  { _id: '5', name: 'Grade 8-B', grade: 8, section: 'B', classTeacher: 'Michael Brown' },
];

// Mock subjects
const mockSubjects = [
  { _id: '1', name: 'Mathematics', code: 'MATH101', department: 'Science' },
  { _id: '2', name: 'Physics', code: 'PHYS101', department: 'Science' },
  { _id: '3', name: 'Chemistry', code: 'CHEM101', department: 'Science' },
  { _id: '4', name: 'Biology', code: 'BIO101', department: 'Science' },
  { _id: '5', name: 'English', code: 'ENG101', department: 'Humanities' },
  { _id: '6', name: 'History', code: 'HIST101', department: 'Humanities' },
];

// Mock for recent reports
const recentReports = [
  {
    id: '1',
    title: 'Q1 Attendance Summary',
    type: 'attendance',
    classes: ['Grade 10-A', 'Grade 11-C'],
    date: '2023-06-15',
    format: 'PDF',
    size: '2.4 MB',
    color: blue[100],
    icon: <CalendarIcon sx={{ color: blue[500] }} />,
    summary: 'Overall attendance: 92%, Absences: 72, Late arrivals: 45'
  },
  {
    id: '2',
    title: 'Midterm Academic Performance',
    type: 'academic',
    classes: ['All Classes'],
    date: '2023-06-10',
    format: 'Excel',
    size: '4.1 MB',
    color: green[100],
    icon: <BarChartIcon sx={{ color: green[500] }} />,
    summary: 'Average score: 76%, Passing rate: 89%, Top performers: 23%'
  },
  {
    id: '3',
    title: 'Q2 Financial Report',
    type: 'financial',
    classes: ['All Classes'],
    date: '2023-06-01',
    format: 'PDF',
    size: '3.7 MB',
    color: orange[100],
    icon: <MoneyIcon sx={{ color: orange[500] }} />,
    summary: 'Revenue: $42,500, Expenses: $38,200, Balance: $4,300'
  },
  {
    id: '4',
    title: 'Student Demographics 2023',
    type: 'student',
    classes: ['All Classes'],
    date: '2023-05-20',
    format: 'Interactive',
    size: '1.8 MB',
    color: purple[100],
    icon: <PersonIcon sx={{ color: purple[500] }} />,
    summary: 'Total students: 450, Gender ratio: 52% male, 48% female'
  },
];

// Report format icons
const formatIcons: Record<string, JSX.Element> = {
  'PDF': <FileIcon fontSize="small" />,
  'Excel': <TableChartIcon fontSize="small" />,
  'CSV': <FileIcon fontSize="small" />,
  'Interactive': <AssessmentIcon fontSize="small" />,
  'Confidential': <LockIcon fontSize="small" />
};

// Mock chart components
const AttendanceChartPreview = () => (
  <Box sx={{ 
    height: 200, 
    bgcolor: 'background.paper', 
    borderRadius: 2, 
    p: 2, 
    border: '1px dashed #ccc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }}>
    <Typography variant="body2" color="textSecondary">
      Attendance chart preview will appear here
    </Typography>
  </Box>
);

const AcademicChartPreview = () => (
  <Box sx={{ 
    height: 200, 
    bgcolor: 'background.paper', 
    borderRadius: 2, 
    p: 2, 
    border: '1px dashed #ccc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }}>
    <Typography variant="body2" color="textSecondary">
      Academic performance chart preview will appear here
    </Typography>
  </Box>
);

const FinancialChartPreview = () => (
  <Box sx={{ 
    height: 200, 
    bgcolor: 'background.paper', 
    borderRadius: 2, 
    p: 2, 
    border: '1px dashed #ccc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }}>
    <Typography variant="body2" color="textSecondary">
      Financial summary chart preview will appear here
    </Typography>
  </Box>
);

const StudentDemographicsPreview = () => (
  <Box sx={{ 
    height: 200, 
    bgcolor: 'background.paper', 
    borderRadius: 2, 
    p: 2, 
    border: '1px dashed #ccc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }}>
    <Typography variant="body2" color="textSecondary">
      Student demographics chart preview will appear here
    </Typography>
  </Box>
);

// Map report types to their preview components
const reportPreviews: Record<string, React.ReactNode> = {
  'attendance': <AttendanceChartPreview />,
  'academic': <AcademicChartPreview />,
  'financial': <FinancialChartPreview />,
  'student': <StudentDemographicsPreview />,
  'teacher': null,
  'trend': null
};

const Reports: React.FC = () => {
  const theme = useTheme();
  const [selectedReportType, setSelectedReportType] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedFormat, setSelectedFormat] = useState('PDF');
  const [reportTitle, setReportTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [currentTab, setCurrentTab] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [favoriteReports, setFavoriteReports] = useState<string[]>(['1', '3']);

  // Handle tab change
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  // Handle form field changes
  const handleReportTypeChange = (event: SelectChangeEvent<string>) => {
    setSelectedReportType(event.target.value);
  };

  const handleClassChange = (event: SelectChangeEvent<string>) => {
    setSelectedClass(event.target.value);
  };

  const handleFormatChange = (event: SelectChangeEvent<string>) => {
    setSelectedFormat(event.target.value);
  };

  // Generate report handler
  const handleGenerateReport = () => {
    if (!selectedReportType) {
      alert('Please select a report type');
      return;
    }
    
    setGenerating(true);
    
    // Simulate API call to generate report
    setTimeout(() => {
      setGenerating(false);
      alert('Report generated successfully! You can now download it.');
    }, 2000);
  };

  // Toggle favorite status for a report
  const toggleFavorite = (reportId: string) => {
    if (favoriteReports.includes(reportId)) {
      setFavoriteReports(favoriteReports.filter(id => id !== reportId));
    } else {
      setFavoriteReports([...favoriteReports, reportId]);
    }
  };

  const selectedReportTypeObj = reportTypes.find(type => type.id === selectedReportType);

  return (
    <Box>
      <PageHeader
        title="Report Generation"
        subtitle="Generate, customize and analyze comprehensive school reports"
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={currentTab} onChange={handleTabChange} aria-label="report tabs">
          <Tab label="Generate Reports" icon={<AssessmentIcon />} iconPosition="start" />
          <Tab label="Saved Reports" icon={<FileIcon />} iconPosition="start" />
          <Tab label="Scheduled Reports" icon={<CalendarIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {currentTab === 0 && (
        <>
          <Card sx={{ p: 3, mb: 4, borderRadius: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                Generate New Report
              </Typography>
              <Tooltip title="Refresh form">
                <IconButton size="small" onClick={() => {
                  setSelectedReportType('');
                  setSelectedClass('');
                  setSelectedSubjects([]);
                  setSelectedFormat('PDF');
                  setReportTitle('');
                }}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
            <Divider sx={{ mb: 3 }} />
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel id="report-type-label">Report Type</InputLabel>
                  <Select
                    labelId="report-type-label"
                    id="report-type"
                    value={selectedReportType}
                    onChange={handleReportTypeChange}
                    label="Report Type"
                  >
                    <MenuItem value="">
                      <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select report type</Typography>
                    </MenuItem>
                    {reportTypes.map((type) => (
                      <MenuItem key={type.id} value={type.id}>
                        <Box display="flex" alignItems="center">
                          <Box sx={{ mr: 1 }}>{type.icon}</Box>
                          {type.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel id="class-label">Class</InputLabel>
                  <Select
                    labelId="class-label"
                    id="class"
                    value={selectedClass}
                    onChange={handleClassChange}
                    label="Class"
                  >
                    <MenuItem value="">
                      <Typography variant="body2" sx={{ fontStyle: 'italic' }}>All Classes</Typography>
                    </MenuItem>
                    {mockClasses.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id}>
                        {cls.name} ({cls.classTeacher})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Report Title"
                  placeholder="Enter a descriptive title"
                  variant="outlined"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  helperText="Use a clear, specific title for easy reference"
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="From Date"
                    value={startDate}
                    onChange={(date: Date | null) => setStartDate(date)}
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
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="To Date"
                    value={endDate}
                    onChange={(date: Date | null) => setEndDate(date)}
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
                <Autocomplete
                  multiple
                  id="subjects"
                  options={mockSubjects.map(subject => subject._id)}
                  getOptionLabel={(option) => {
                    const subject = mockSubjects.find(s => s._id === option);
                    return subject ? `${subject.name} (${subject.code})` : '';
                  }}
                  value={selectedSubjects}
                  onChange={(_event, newValue) => {
                    setSelectedSubjects(newValue);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Subjects"
                      placeholder="Select relevant subjects"
                      helperText="Optional: Filter by specific subjects"
                    />
                  )}
                  disabled={!['academic', 'attendance', 'teacher'].includes(selectedReportType)}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel id="format-label">Report Format</InputLabel>
                  <Select
                    labelId="format-label"
                    id="format"
                    value={selectedFormat}
                    onChange={handleFormatChange}
                    label="Report Format"
                    disabled={!selectedReportType}
                  >
                    {selectedReportTypeObj ? (
                      selectedReportTypeObj.formats.map((format) => (
                        <MenuItem key={format} value={format}>
                          <Box display="flex" alignItems="center">
                            <Box sx={{ mr: 1 }}>
                              {formatIcons[format] || <FileIcon fontSize="small" />}
                            </Box>
                            {format}
                          </Box>
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem value="PDF">PDF</MenuItem>
                    )}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {selectedReportType && (
              <Box mt={4}>
                <Typography variant="subtitle2" gutterBottom>
                  Report Preview
                </Typography>
                <Box mt={2} mb={3} sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2, overflow: 'hidden' }}>
                  {reportPreviews[selectedReportType] || (
                    <Box sx={{ 
                      height: 200, 
                      bgcolor: 'background.paper', 
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 2
                    }}>
                      <Typography variant="body2" color="textSecondary">
                        No preview available for this report type
                      </Typography>
                    </Box>
                  )}
                </Box>
                
                <Alert severity="info" sx={{ mb: 3 }}>
                  <Box display="flex" alignItems="flex-start">
                    <InfoIcon sx={{ mr: 1 }} />
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {selectedReportTypeObj?.name} Information:
                      </Typography>
                      <Typography variant="body2">
                        {selectedReportTypeObj?.description}
                      </Typography>
                    </Box>
                  </Box>
                </Alert>
              </Box>
            )}
            
            <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
              <Button 
                variant="outlined" 
                color="primary"
                startIcon={<PrintIcon />}
                disabled={!selectedReportType || generating}
              >
                Print Preview
              </Button>
              <Button 
                variant="contained" 
                color="primary"
                startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <DownloadIcon />}
                onClick={handleGenerateReport}
                disabled={!selectedReportType || generating}
              >
                {generating ? 'Generating...' : 'Generate Report'}
              </Button>
            </Box>
          </Card>
          
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">
              Recent Reports
            </Typography>
            <Button size="small" startIcon={<RefreshIcon />}>
              Refresh
            </Button>
          </Box>
          
          <Grid container spacing={3}>
            {recentReports.map((report) => (
              <Grid item xs={12} md={6} lg={3} key={report.id}>
                <Paper 
                  sx={{ 
                    p: 3, 
                    borderRadius: 2, 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    borderLeft: `4px solid ${reportTypes.find(t => t.id === report.type)?.icon.props.sx.color || blue[500]}`
                  }}
                >
                  <Box position="absolute" top={10} right={10}>
                    <IconButton 
                      size="small" 
                      onClick={() => toggleFavorite(report.id)}
                      color={favoriteReports.includes(report.id) ? "primary" : "default"}
                    >
                      <BookmarkIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Box display="flex" alignItems="center" mb={1}>
                    {report.icon}
                    <Typography variant="h6" sx={{ ml: 1 }}>
                      {report.title}
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" color="textSecondary" mb={2}>
                    {report.summary}
                  </Typography>
                  
                  <Stack direction="row" spacing={1} mb={2}>
                    <Chip 
                      label={reportTypes.find(t => t.id === report.type)?.name || report.type} 
                      size="small" 
                      variant="outlined"
                    />
                    <Chip 
                      label={report.format} 
                      size="small" 
                      variant="outlined"
                    />
                  </Stack>
                  
                  <Typography variant="caption" color="textSecondary" display="block" mb={2}>
                    Generated: {new Date(report.date).toLocaleDateString()} • Size: {report.size}
                  </Typography>
                  
                  <Box display="flex" justifyContent="space-between" mt="auto">
                    <Button size="small" startIcon={<PrintIcon />}>
                      Print
                    </Button>
                    <Button size="small" startIcon={<DownloadIcon />} variant="contained" color="primary">
                      Download
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {currentTab === 1 && (
        <Box>
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Saved Reports
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Access your bookmarked and saved reports for quick reference
            </Typography>
            
            <Grid container spacing={3}>
              {recentReports
                .filter(report => favoriteReports.includes(report.id))
                .map((report) => (
                <Grid item xs={12} md={6} key={report.id}>
                  <Paper 
                    sx={{ 
                      p: 3, 
                      borderRadius: 2,
                      border: `1px solid ${theme.palette.divider}`,
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center'
                    }}
                  >
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        borderRadius: 2, 
                        bgcolor: report.color,
                        display: 'flex',
                        mr: 2
                      }}
                    >
                      {report.icon}
                    </Box>
                    
                    <Box flex={1}>
                      <Typography variant="subtitle1">
                        {report.title}
                      </Typography>
                      <Typography variant="caption" color="textSecondary" display="block">
                        Generated: {new Date(report.date).toLocaleDateString()} • {report.format}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <IconButton size="small" onClick={() => toggleFavorite(report.id)}>
                        <BookmarkIcon fontSize="small" color="primary" />
                      </IconButton>
                      <IconButton size="small">
                        <DownloadIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
            
            {favoriteReports.length === 0 && (
              <Alert severity="info" sx={{ mt: 2 }}>
                You don't have any saved reports yet. Bookmark reports to see them here.
              </Alert>
            )}
          </Paper>
        </Box>
      )}

      {currentTab === 2 && (
        <Box>
          <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Scheduled Reports
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Configure automated reports to be generated on a recurring schedule
            </Typography>
            
            <Alert severity="info" sx={{ mb: 3 }}>
              This feature will be available in the next update. Stay tuned!
            </Alert>
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default Reports; 