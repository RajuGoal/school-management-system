// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
  Stack,
  Alert,
  useTheme,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Assignment as AssignmentIcon,
  Check as CheckIcon,
  CloudUpload as CloudUploadIcon,
  FilterList as FilterListIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Schedule as ScheduleIcon,
  School as SchoolIcon,
  Warning as WarningIcon,
  CalendarToday as CalendarIcon,
  AttachFile as AttachFileIcon,
  Book as BookIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Define types
interface AssignmentItem {
  _id: string;
  title: string;
  description: string;
  class: {
    _id: string;
    name: string;
    grade: number;
    section: string;
  };
  subject: {
    _id: string;
    name: string;
  };
  teacher: {
    _id: string;
    name: string;
  };
  dueDate: string;
  maxMarks: number;
  status: 'assigned' | 'submitted' | 'graded' | 'late' | 'pending';
  submissionStatus?: {
    status: 'submitted' | 'graded' | 'late' | 'not_submitted';
    submittedOn?: string;
    grade?: number;
    feedback?: string;
    fileUrl?: string;
    fileName?: string;
  };
}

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
      id={`assignment-tabpanel-${index}`}
      aria-labelledby={`assignment-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const a11yProps = (index: number) => {
  return {
    id: `assignment-tab-${index}`,
    'aria-controls': `assignment-tabpanel-${index}`,
  };
};

const StudentAssignments: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  
  const queryParams = new URLSearchParams(location.search);
  const classIdParam = queryParams.get('class');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [filteredAssignments, setFilteredAssignments] = useState<AssignmentItem[]>([]);
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetchAssignments();
  }, [classIdParam]);
  
  useEffect(() => {
    filterAssignments();
  }, [assignments, tabValue, searchQuery]);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/student/assignments');
      
      if (response.success) {
        const assignmentsData = response.data as any;
        setAssignments(
          Array.isArray(assignmentsData.data) 
            ? assignmentsData.data 
            : Array.isArray(assignmentsData)
              ? assignmentsData
              : []
        );
      } else {
        setError(response.error || 'Failed to load assignments');
      }
    } catch (err: any) {
      console.error('Error fetching assignments:', err);
      setError(err.message || 'Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  };
  
  const filterAssignments = () => {
    let filtered = [...assignments];
    
    // Filter by tab value
    if (tabValue === 1) {
      // Pending assignments
      filtered = filtered.filter(
        a => a.status === 'assigned' || a.status === 'pending'
      );
    } else if (tabValue === 2) {
      // Submitted assignments
      filtered = filtered.filter(
        a => a.status === 'submitted' || a.status === 'graded'
      );
    } else if (tabValue === 3) {
      // Late assignments
      filtered = filtered.filter(a => a.status === 'late');
    }
    
    // Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        a =>
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query) ||
          a.class.name.toLowerCase().includes(query) ||
          a.subject.name.toLowerCase().includes(query)
      );
    }
    
    setFilteredAssignments(filtered);
  };

  const handleTabChange = (_: React.ChangeEvent<{}>, newValue: number) => {
    setTabValue(newValue);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAssignments();
  };
  
  const handleSubmitOpen = (assignment: AssignmentItem) => {
    setSelectedAssignment(assignment);
    setSubmitDialogOpen(true);
    setSubmissionText('');
    setSubmissionFile(null);
    setSubmitError(null);
  };
  
  const handleSubmitClose = () => {
    setSubmitDialogOpen(false);
    setSelectedAssignment(null);
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSubmissionFile(e.target.files[0]);
    }
  };
  
  const handleSubmissionTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubmissionText(e.target.value);
  };
  
  const handleSubmit = async () => {
    if (!selectedAssignment) return;
    
    setSubmitting(true);
    setSubmitError(null);
    
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      // In a real app, we would upload the file to a server
      // and then send the file URL along with the submission
      
      // For demo purposes, we'll just submit the text
      const payload = {
        assignmentId: selectedAssignment._id,
        submissionText,
        fileName: submissionFile?.name || '',
        fileUrl: submissionFile ? URL.createObjectURL(submissionFile) : '',
      };
      
      const response = await api.post('/assignments/submit', payload);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to submit assignment');
      }
      
      // Update the local assignment status
      setAssignments(prev =>
        prev.map(a =>
          a._id === selectedAssignment._id
            ? {
                ...a,
                status: 'submitted',
                submissionStatus: {
                  status: 'submitted',
                  submittedOn: new Date().toISOString(),
                  fileUrl: payload.fileUrl,
                  fileName: payload.fileName,
                },
              }
            : a
        )
      );
      
      handleSubmitClose();
    } catch (err: any) {
      console.error('Error submitting assignment:', err);
      setSubmitError(err.message || 'Failed to submit assignment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd, yyyy');
  };
  
  // Check if assignment is overdue
  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };
  
  // Get status chip for assignment
  const getStatusChip = (assignment: AssignmentItem) => {
    switch (assignment.status) {
      case 'submitted':
        return (
          <Chip
            size="small"
            label="Submitted"
            color="success"
            icon={<CheckIcon />}
          />
        );
      case 'graded':
        return (
          <Chip
            size="small"
            label="Graded"
            color="success"
            icon={<CheckIcon />}
          />
        );
      case 'late':
        return (
          <Chip
            size="small"
            label="Late"
            color="warning"
            icon={<WarningIcon />}
          />
        );
      default:
        return isOverdue(assignment.dueDate) ? (
          <Chip
            size="small"
            label="Overdue"
            color="error"
            icon={<WarningIcon />}
          />
        ) : (
          <Chip
            size="small"
            label="Pending"
            color="primary"
            icon={<ScheduleIcon />}
          />
        );
    }
  };

  if (loading && !refreshing) {
    return <Loading message="Loading assignments..." />;
  }

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        title="My Assignments"
        subtitle="View and submit your assignments"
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
      
      {/* Filters */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 2, 
          mb: 3, 
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={7}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ 
                borderBottom: 1, 
                borderColor: 'divider',
                '.MuiTabs-indicator': {
                  height: 3,
                  borderRadius: '3px 3px 0 0',
                }
              }}
            >
              <Tab
                label="All Assignments"
                icon={<AssignmentIcon />}
                iconPosition="start"
                {...a11yProps(0)}
              />
              <Tab
                label="Pending"
                icon={<ScheduleIcon />}
                iconPosition="start"
                {...a11yProps(1)}
              />
              <Tab
                label="Submitted"
                icon={<CheckIcon />}
                iconPosition="start"
                {...a11yProps(2)}
              />
              <Tab
                label="Late"
                icon={<WarningIcon />}
                iconPosition="start"
                {...a11yProps(3)}
              />
            </Tabs>
          </Grid>
          
          <Grid item xs={12} md={5}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                placeholder="Search assignments..."
                variant="outlined"
                fullWidth
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
                }}
              />
              <Tooltip title="Refresh">
                <IconButton onClick={handleRefresh} disabled={refreshing}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>
        </Grid>
      </Paper>
      
      {/* Assignment Tabs Content */}
      <TabPanel value={tabValue} index={0}>
        {renderAssignmentsList('All Assignments')}
      </TabPanel>
      
      <TabPanel value={tabValue} index={1}>
        {renderAssignmentsList('Pending Assignments')}
      </TabPanel>
      
      <TabPanel value={tabValue} index={2}>
        {renderAssignmentsList('Submitted Assignments')}
      </TabPanel>
      
      <TabPanel value={tabValue} index={3}>
        {renderAssignmentsList('Late Assignments')}
      </TabPanel>
      
      {/* Assignment Submission Dialog */}
      <Dialog
        open={submitDialogOpen}
        onClose={handleSubmitClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CloudUploadIcon sx={{ mr: 1 }} />
            Submit Assignment
          </Box>
        </DialogTitle>
        
        <DialogContent dividers>
          {submitError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {submitError}
            </Alert>
          )}
          
          {selectedAssignment && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedAssignment.title}
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  {selectedAssignment.description}
                </Typography>
              </Box>
              
              <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
                <Chip
                  icon={<SchoolIcon />}
                  label={`${selectedAssignment.class.name}`}
                  variant="outlined"
                  size="small"
                />
                <Chip
                  icon={<CalendarIcon />}
                  label={`Due: ${formatDate(selectedAssignment.dueDate)}`}
                  variant="outlined"
                  size="small"
                  color={isOverdue(selectedAssignment.dueDate) ? "error" : "default"}
                />
                <Chip
                  label={`Max Marks: ${selectedAssignment.maxMarks}`}
                  variant="outlined"
                  size="small"
                />
              </Stack>
              
              <Divider sx={{ mb: 3 }} />
              
              <Typography variant="subtitle1" gutterBottom>
                Your Submission
              </Typography>
              
              <TextField
                label="Submission Text"
                multiline
                rows={4}
                fullWidth
                variant="outlined"
                value={submissionText}
                onChange={handleSubmissionTextChange}
                placeholder="Enter your submission text here..."
                sx={{ mb: 3 }}
              />
              
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  Attach Files
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <input
                    accept="*/*"
                    style={{ display: 'none' }}
                    id="contained-button-file"
                    type="file"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="contained-button-file">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<AttachFileIcon />}
                      sx={{ mb: 1 }}
                    >
                      Choose File
                    </Button>
                  </label>
                  
                  {submissionFile && (
                    <Box sx={{ mt: 1, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <AttachFileIcon color="primary" fontSize="small" />
                        <Typography variant="body2">
                          {submissionFile.name} ({(submissionFile.size / 1024).toFixed(1)} KB)
                        </Typography>
                      </Stack>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleSubmitClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={submitting || (!submissionText && !submissionFile)}
            startIcon={submitting ? <CircularProgress size={20} /> : <CloudUploadIcon />}
          >
            {submitting ? 'Submitting...' : 'Submit Assignment'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
  
  function renderAssignmentsList(title: string) {
    if (filteredAssignments.length === 0) {
      return (
        <Paper 
          elevation={0} 
          sx={{ 
            p: 4, 
            textAlign: 'center',
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <AssignmentIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No {title.toLowerCase()} found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {tabValue === 0
              ? "You don't have any assignments yet."
              : tabValue === 1
              ? "You don't have any pending assignments."
              : tabValue === 2
              ? "You haven't submitted any assignments yet."
              : "You don't have any late assignments."}
          </Typography>
        </Paper>
      );
    }
    
    return (
      <Grid container spacing={3}>
        {filteredAssignments.map((assignment) => (
          <Grid item xs={12} md={6} lg={4} key={assignment._id}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card 
                elevation={0} 
                variant="outlined"
                sx={{ 
                  borderRadius: 2,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: theme.shadows[5]
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" fontWeight="medium" gutterBottom>
                      {assignment.title}
                    </Typography>
                    {getStatusChip(assignment)}
                  </Box>
                  
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ 
                      mb: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      minHeight: '3.6em'
                    }}
                  >
                    {assignment.description}
                  </Typography>
                  
                  <Divider sx={{ mb: 2 }} />
                  
                  <Stack spacing={1}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SchoolIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        Class: {assignment.class.name}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BookIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        Subject: {assignment.subject.name}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarIcon fontSize="small" color="action" />
                      <Typography 
                        variant="body2"
                        color={isOverdue(assignment.dueDate) && assignment.status !== 'submitted' && assignment.status !== 'graded' ? 'error' : 'text.secondary'}
                        fontWeight={isOverdue(assignment.dueDate) && assignment.status !== 'submitted' && assignment.status !== 'graded' ? 'medium' : 'normal'}
                      >
                        Due: {formatDate(assignment.dueDate)}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
                
                <CardActions sx={{ p: 2, pt: 0 }}>
                  {(assignment.status === 'assigned' || assignment.status === 'pending') && (
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<CloudUploadIcon />}
                      onClick={() => handleSubmitOpen(assignment)}
                      color={isOverdue(assignment.dueDate) ? "warning" : "primary"}
                    >
                      {isOverdue(assignment.dueDate) ? 'Submit Late' : 'Submit Assignment'}
                    </Button>
                  )}
                  
                  {assignment.status === 'submitted' && (
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<CheckIcon />}
                      color="success"
                      disabled
                    >
                      Submitted
                    </Button>
                  )}
                  
                  {assignment.status === 'graded' && assignment.submissionStatus?.grade !== undefined && (
                    <Button
                      variant="outlined"
                      fullWidth
                      color="success"
                    >
                      Grade: {assignment.submissionStatus.grade}/{assignment.maxMarks}
                    </Button>
                  )}
                  
                  {assignment.status === 'late' && (
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<WarningIcon />}
                      color="warning"
                    >
                      Marked Late
                    </Button>
                  )}
                </CardActions>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    );
  }
};

export default StudentAssignments; 