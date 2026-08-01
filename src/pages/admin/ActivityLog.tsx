// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  useTheme,
  Alert,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  DownloadOutlined as DownloadIcon,
  Circle as CircleIcon,
  CalendarMonth as CalendarIcon,
  Person as PersonIcon,
  Category as CategoryIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { format, parseISO, isValid, subDays } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';

interface Activity {
  id: string;
  user: string;
  userId: string;
  userType: 'admin' | 'teacher' | 'student' | 'system';
  action: string;
  category: string;
  details: string;
  timestamp: string;
  ipAddress?: string;
}

const ActivityLog: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  
  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState<Date | null>(subDays(new Date(), 7));
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [showFilters, setShowFilters] = useState(false);

  // Get unique categories for filtering
  const categories = ['all', ...Array.from(new Set(activities.map(activity => activity.category)))];
  
  useEffect(() => {
    fetchActivities();
  }, []);
  
  useEffect(() => {
    applyFilters();
  }, [searchQuery, userTypeFilter, categoryFilter, startDate, endDate, activities]);
  
  const fetchActivities = async () => {
    setLoading(true);
    setError(null);
    setRefreshing(true);
    
    try {
      const response = await api.get('/admin/activities');
      
      if (response.success && response.data) {
        setActivities(response.data as Activity[]);
        setFilteredActivities(response.data as Activity[]);
      } else {
        // If API fails, use mock data
        const mockActivities: Activity[] = [
          {
            id: '1',
            user: 'John Smith',
            userId: 'admin1',
            userType: 'admin',
            action: 'added a new teacher',
            category: 'user management',
            details: 'Added teacher Emma Johnson to the system',
            timestamp: new Date(2023, 8, 1, 10, 30).toISOString(),
            ipAddress: '192.168.1.1'
          },
          {
            id: '2',
            user: 'Emma Johnson',
            userId: 'teacher1',
            userType: 'teacher',
            action: 'submitted grades',
            category: 'academics',
            details: 'Submitted final grades for Science 101 class',
            timestamp: new Date(2023, 8, 2, 14, 45).toISOString(),
            ipAddress: '192.168.1.2'
          },
          {
            id: '3',
            user: 'Alex Brown',
            userId: 'student1',
            userType: 'student',
            action: 'submitted assignment',
            category: 'academics',
            details: 'Submitted Math assignment: Quadratic Equations',
            timestamp: new Date(2023, 8, 3, 9, 15).toISOString(),
            ipAddress: '192.168.1.3'
          },
          {
            id: '4',
            user: 'System',
            userId: 'system',
            userType: 'system',
            action: 'performed database backup',
            category: 'system',
            details: 'Automated daily database backup completed',
            timestamp: new Date(2023, 8, 3, 23, 0).toISOString(),
            ipAddress: 'localhost'
          },
          {
            id: '5',
            user: 'Jane Williams',
            userId: 'admin2',
            userType: 'admin',
            action: 'created a new class',
            category: 'academics',
            details: 'Created new class: Physics 202 for 11th grade',
            timestamp: new Date(2023, 8, 4, 11, 20).toISOString(),
            ipAddress: '192.168.1.4'
          },
          {
            id: '6',
            user: 'Michael Lee',
            userId: 'teacher2',
            userType: 'teacher',
            action: 'created assignment',
            category: 'academics',
            details: 'Created new assignment: Literature Essay for English 101',
            timestamp: new Date(2023, 8, 5, 13, 10).toISOString(),
            ipAddress: '192.168.1.5'
          },
          {
            id: '7',
            user: 'Sarah Davis',
            userId: 'student2',
            userType: 'student',
            action: 'viewed grades',
            category: 'academics',
            details: 'Viewed grade report for Fall semester',
            timestamp: new Date(2023, 8, 6, 16, 30).toISOString(),
            ipAddress: '192.168.1.6'
          },
          {
            id: '8',
            user: 'Robert Garcia',
            userId: 'admin3',
            userType: 'admin',
            action: 'updated school policy',
            category: 'administration',
            details: 'Updated attendance policy document',
            timestamp: new Date(2023, 8, 7, 9, 45).toISOString(),
            ipAddress: '192.168.1.7'
          },
          {
            id: '9',
            user: 'Jennifer Martinez',
            userId: 'teacher3',
            userType: 'teacher',
            action: 'took attendance',
            category: 'attendance',
            details: 'Marked attendance for Math 101 class',
            timestamp: new Date(2023, 8, 8, 8, 15).toISOString(),
            ipAddress: '192.168.1.8'
          },
          {
            id: '10',
            user: 'Daniel Wilson',
            userId: 'student3',
            userType: 'student',
            action: 'registered for course',
            category: 'academics',
            details: 'Registered for Computer Science 301 elective',
            timestamp: new Date(2023, 8, 9, 10, 0).toISOString(),
            ipAddress: '192.168.1.9'
          },
          {
            id: '11',
            user: 'Lisa Taylor',
            userId: 'admin4',
            userType: 'admin',
            action: 'generated report',
            category: 'administration',
            details: 'Generated financial report for Q3',
            timestamp: new Date(2023, 8, 10, 14, 0).toISOString(),
            ipAddress: '192.168.1.10'
          },
          {
            id: '12',
            user: 'James Anderson',
            userId: 'teacher4',
            userType: 'teacher',
            action: 'scheduled event',
            category: 'events',
            details: 'Scheduled Science Fair for October 15',
            timestamp: new Date(2023, 8, 11, 11, 30).toISOString(),
            ipAddress: '192.168.1.11'
          },
          {
            id: '13',
            user: 'Emily Thomas',
            userId: 'student4',
            userType: 'student',
            action: 'requested transcript',
            category: 'administration',
            details: 'Requested official transcript for college application',
            timestamp: new Date(2023, 8, 12, 15, 20).toISOString(),
            ipAddress: '192.168.1.12'
          },
          {
            id: '14',
            user: 'System',
            userId: 'system',
            userType: 'system',
            action: 'performed system update',
            category: 'system',
            details: 'Applied security patches to server',
            timestamp: new Date(2023, 8, 13, 2, 0).toISOString(),
            ipAddress: 'localhost'
          },
          {
            id: '15',
            user: 'Christopher Harris',
            userId: 'admin5',
            userType: 'admin',
            action: 'added new student',
            category: 'user management',
            details: 'Enrolled new student: Sophia Rodriguez',
            timestamp: new Date(2023, 8, 14, 9, 0).toISOString(),
            ipAddress: '192.168.1.13'
          }
        ];
        
        setActivities(mockActivities);
        setFilteredActivities(mockActivities);
      }
    } catch (err: any) {
      console.error('Error fetching activities:', err);
      setError(err.message || 'An error occurred while fetching activities');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  const applyFilters = () => {
    let filtered = [...activities];
    
    // Apply search query filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (activity) =>
          activity.user.toLowerCase().includes(query) ||
          activity.action.toLowerCase().includes(query) ||
          activity.details.toLowerCase().includes(query) ||
          activity.category.toLowerCase().includes(query)
      );
    }
    
    // Apply user type filter
    if (userTypeFilter !== 'all') {
      filtered = filtered.filter(activity => activity.userType === userTypeFilter);
    }
    
    // Apply category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(activity => activity.category === categoryFilter);
    }
    
    // Apply date range filter
    if (startDate && endDate) {
      filtered = filtered.filter(activity => {
        const activityDate = parseISO(activity.timestamp);
        if (!isValid(activityDate)) return false;
        
        // Set hours to 0 for start date and 23:59:59 for end date for inclusive comparison
        const startOfDay = new Date(startDate);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        
        return activityDate >= startOfDay && activityDate <= endOfDay;
      });
    }
    
    setFilteredActivities(filtered);
    setPage(0); // Reset to first page when filters change
  };
  
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  const handleRefresh = () => {
    fetchActivities();
  };
  
  const handleClearFilters = () => {
    setSearchQuery('');
    setUserTypeFilter('all');
    setCategoryFilter('all');
    setStartDate(subDays(new Date(), 7));
    setEndDate(new Date());
  };
  
  const handleExport = () => {
    // Implementation for exporting activity data
    console.log('Export activities');
  };
  
  const getActivityTypeColor = (userType: string) => {
    switch (userType) {
      case 'admin':
        return theme.palette.primary.main;
      case 'teacher':
        return theme.palette.info.main;
      case 'student':
        return theme.palette.success.main;
      case 'system':
        return theme.palette.warning.main;
      default:
        return theme.palette.grey[500];
    }
  };
  
  const formatDateTime = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (!isValid(date)) return 'Invalid date';
      return format(date, 'MMM d, yyyy • h:mm a');
    } catch (error) {
      return 'Invalid date';
    }
  };
  
  if (loading && !refreshing) {
    return <Loading message="Loading activity logs..." />;
  }
  
  return (
    <Box>
      <PageHeader 
        title="Activity Log" 
        subtitle="View all system activities and actions"
      />
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      {/* Action bar */}
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3 
        }}
      >
        <Button
          variant="outlined"
          startIcon={<FilterIcon />}
          onClick={() => setShowFilters(!showFilters)}
          sx={{ borderRadius: 2 }}
        >
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </Button>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            sx={{ borderRadius: 2 }}
          >
            Export
          </Button>
        </Box>
      </Box>
      
      {/* Search and filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2, display: showFilters ? 'block' : 'none' }}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search activities..."
                variant="outlined"
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setSearchQuery('')}
                        edge="end"
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>User Type</InputLabel>
                <Select
                  value={userTypeFilter}
                  label="User Type"
                  onChange={(e) => setUserTypeFilter(e.target.value)}
                  startAdornment={
                    <InputAdornment position="start">
                      <PersonIcon fontSize="small" color="action" />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="all">All Users</MenuItem>
                  <MenuItem value="admin">Administrators</MenuItem>
                  <MenuItem value="teacher">Teachers</MenuItem>
                  <MenuItem value="student">Students</MenuItem>
                  <MenuItem value="system">System</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={categoryFilter}
                  label="Category"
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  startAdornment={
                    <InputAdornment position="start">
                      <CategoryIcon fontSize="small" color="action" />
                    </InputAdornment>
                  }
                >
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker
                label="From Date"
                value={startDate}
                onChange={(newValue) => setStartDate(newValue)}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker
                label="To Date"
                value={endDate}
                onChange={(newValue) => setEndDate(newValue)}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
            
            <Grid item xs={12} md={12} textAlign="right">
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleClearFilters}
                startIcon={<ClearIcon />}
                size="small"
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </LocalizationProvider>
      </Paper>
      
      {refreshing && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}
      
      {/* Activity list */}
      <Card sx={{ overflow: 'hidden', borderRadius: 2 }}>
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <TableContainer sx={{ flexGrow: 1 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Details</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Date & Time</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredActivities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                      <Typography variant="body1" color="text.secondary">
                        No activities found matching your filters.
                      </Typography>
                      <Button
                        variant="text"
                        color="primary"
                        onClick={handleClearFilters}
                        sx={{ mt: 1 }}
                      >
                        Clear Filters
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredActivities
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((activity) => (
                      <TableRow 
                        key={activity.id} 
                        hover
                        sx={{ 
                          '&:hover': { 
                            backgroundColor: theme.palette.action.hover,
                          } 
                        }}
                      >
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <CircleIcon 
                              sx={{ 
                                fontSize: 10, 
                                mr: 1, 
                                color: getActivityTypeColor(activity.userType)
                              }} 
                            />
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {activity.user}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                                {activity.userType}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {activity.action}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={activity.category} 
                            size="small" 
                            sx={{ 
                              textTransform: 'capitalize',
                              bgcolor: 
                                activity.category === 'academics' ? `${theme.palette.primary.main}20` :
                                activity.category === 'user management' ? `${theme.palette.success.main}20` :
                                activity.category === 'system' ? `${theme.palette.warning.main}20` :
                                activity.category === 'administration' ? `${theme.palette.info.main}20` :
                                activity.category === 'attendance' ? `${theme.palette.secondary.main}20` :
                                activity.category === 'events' ? `${theme.palette.error.main}20` :
                                `${theme.palette.grey[500]}20`,
                              color: 
                                activity.category === 'academics' ? theme.palette.primary.main :
                                activity.category === 'user management' ? theme.palette.success.main :
                                activity.category === 'system' ? theme.palette.warning.main :
                                activity.category === 'administration' ? theme.palette.info.main :
                                activity.category === 'attendance' ? theme.palette.secondary.main :
                                activity.category === 'events' ? theme.palette.error.main :
                                theme.palette.grey[700],
                            }} 
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {activity.details}
                          </Typography>
                          {activity.ipAddress && (
                            <Typography variant="caption" color="text.secondary">
                              IP: {activity.ipAddress}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <CalendarIcon 
                              fontSize="small" 
                              color="action" 
                              sx={{ mr: 0.5, fontSize: 14 }} 
                            />
                            <Typography variant="body2">
                              {formatDateTime(activity.timestamp)}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredActivities.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Box>
      </Card>
    </Box>
  );
};

export default ActivityLog; 