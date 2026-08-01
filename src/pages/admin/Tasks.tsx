// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  LinearProgress,
  Alert,
  IconButton,
  useTheme,
  TextField,
  InputAdornment,
  MenuItem,
  FormControl,
  Select,
  InputLabel,
  Button,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  School as SchoolIcon,
  AccessTime as AccessTimeIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  assignedTo: string;
  assigneeType: 'teacher' | 'admin' | 'staff';
  category: string;
  createdAt: string;
}

const Tasks: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  
  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // In a real app, you would fetch tasks from an API
  // For now, we'll simulate with mock data
  const fetchTasks = async () => {
    try {
      setError(null);
      setRefreshing(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data for tasks
      const mockTasks: Task[] = [
        {
          id: '1',
          title: 'Prepare end of semester exams',
          description: 'Create question papers for all subjects in Grade 10',
          status: 'pending',
          priority: 'high',
          dueDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(),
          assignedTo: 'Department Heads',
          assigneeType: 'teacher',
          category: 'Academics',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(),
        },
        {
          id: '2',
          title: 'Update student attendance records',
          description: 'Ensure all attendance records are up to date for the month',
          status: 'completed',
          priority: 'medium',
          dueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
          assignedTo: 'Class Teachers',
          assigneeType: 'teacher',
          category: 'Administration',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
        },
        {
          id: '3',
          title: 'Schedule parent-teacher meeting',
          description: 'Arrange meeting schedule for all classes',
          status: 'pending',
          priority: 'medium',
          dueDate: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString(),
          assignedTo: 'Admin Staff',
          assigneeType: 'admin',
          category: 'Communications',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(),
        },
        {
          id: '4',
          title: 'Submit annual budget proposal',
          description: 'Finalize and submit the annual budget for next academic year',
          status: 'overdue',
          priority: 'high',
          dueDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(),
          assignedTo: 'Finance Department',
          assigneeType: 'admin',
          category: 'Finance',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 15)).toISOString(),
        },
        {
          id: '5',
          title: 'Organize science exhibition',
          description: 'Plan and organize the annual science exhibition',
          status: 'pending',
          priority: 'low',
          dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
          assignedTo: 'Science Department',
          assigneeType: 'teacher',
          category: 'Events',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(),
        },
        {
          id: '6',
          title: 'Library inventory check',
          description: 'Conduct quarterly inventory check of library books',
          status: 'pending',
          priority: 'low',
          dueDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString(),
          assignedTo: 'Librarian',
          assigneeType: 'staff',
          category: 'Administration',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString(),
        },
        {
          id: '7',
          title: 'Update school website content',
          description: 'Review and update content on the school website',
          status: 'overdue',
          priority: 'medium',
          dueDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
          assignedTo: 'IT Department',
          assigneeType: 'staff',
          category: 'IT',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 20)).toISOString(),
        },
        {
          id: '8',
          title: 'Prepare report cards',
          description: 'Generate and review student report cards for semester end',
          status: 'pending',
          priority: 'high',
          dueDate: new Date(new Date().setDate(new Date().getDate() + 3)).toISOString(),
          assignedTo: 'Class Teachers',
          assigneeType: 'teacher',
          category: 'Academics',
          createdAt: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
        },
      ];
      
      setTasks(mockTasks);
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setError(err.message || 'Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleRefresh = () => {
    fetchTasks();
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Filter tasks based on search term and filters
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Paginate tasks
  const paginatedTasks = filteredTasks.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Helper function to get status chip color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'primary';
      case 'overdue':
        return 'error';
      default:
        return 'default';
    }
  };

  // Helper function to get priority chip color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'default';
    }
  };

  if (loading) {
    return <Loading message="Loading tasks..." />;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <PageHeader
          title="Tasks"
          subtitle="Manage and track pending tasks and assignments"
        />
        <Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ mr: 2 }}
          >
            Add Task
          </Button>
          <IconButton 
            color="primary" 
            onClick={handleRefresh} 
            disabled={refreshing}
          >
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>

      {refreshing && (
        <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box display="flex" gap={2} flexWrap="wrap">
          <TextField
            placeholder="Search tasks..."
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="status-filter-label">Status</InputLabel>
            <Select
              labelId="status-filter-label"
              id="status-filter"
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="overdue">Overdue</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="priority-filter-label">Priority</InputLabel>
            <Select
              labelId="priority-filter-label"
              id="priority-filter"
              value={priorityFilter}
              label="Priority"
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <MenuItem value="all">All Priorities</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="low">Low</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Tasks Table */}
      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ backgroundColor: theme.palette.grey[100] }}>
              <TableRow>
                <TableCell>Task</TableCell>
                <TableCell>Assigned To</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Category</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedTasks.length > 0 ? (
                paginatedTasks.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {task.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {task.description}
                      </Typography>
                    </TableCell>
                    <TableCell>{task.assignedTo}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center">
                        <AccessTimeIcon 
                          fontSize="small" 
                          color={
                            new Date(task.dueDate) < new Date() && task.status !== 'completed'
                              ? 'error'
                              : 'inherit'
                          }
                          sx={{ mr: 1, opacity: 0.7 }}
                        />
                        {format(new Date(task.dueDate), 'MMM d, yyyy')}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={task.priority} 
                        size="small" 
                        color={getPriorityColor(task.priority) as any}
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={task.status} 
                        size="small" 
                        color={getStatusColor(task.status) as any}
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={task.category} 
                        size="small"
                        variant="outlined"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography variant="body2" color="text.secondary">
                      No tasks found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredTasks.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default Tasks; 