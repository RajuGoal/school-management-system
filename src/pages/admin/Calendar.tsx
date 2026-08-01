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
  Button,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Chip,
  Tooltip,
  useTheme,
  LinearProgress,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Add as AddIcon,
  Event as EventIcon,
  School as SchoolIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Celebration as CelebrationIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
} from '@mui/icons-material';
import { format, parse, addMonths, subMonths, addDays, isSameDay, isSameMonth, startOfMonth, endOfMonth, eachDayOfInterval, getDay, startOfWeek, endOfWeek } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import PageHeader from '../../components/common/PageHeader';
import api from '../../services/api';

// Define event types and interfaces
type EventType = 'academic' | 'holiday' | 'exam' | 'activity' | 'meeting';

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  startDate: Date | string;
  endDate?: Date | string;
  type: EventType;
  allDay: boolean;
  location?: string;
  participants?: string[];
  color?: string;
}

const getEventColor = (type: EventType, theme: any): string => {
  switch (type) {
    case 'academic':
      return theme.palette.primary.main;
    case 'holiday':
      return theme.palette.success.main;
    case 'exam':
      return theme.palette.error.main;
    case 'activity':
      return theme.palette.warning.main;
    case 'meeting':
      return theme.palette.secondary.main;
    default:
      return theme.palette.grey[500];
  }
};

const getEventIcon = (type: EventType) => {
  switch (type) {
    case 'academic':
      return <SchoolIcon fontSize="small" />;
    case 'holiday':
      return <CelebrationIcon fontSize="small" />;
    case 'exam':
      return <AssignmentIcon fontSize="small" />;
    case 'activity':
      return <EventIcon fontSize="small" />;
    case 'meeting':
      return <PeopleIcon fontSize="small" />;
    default:
      return <EventIcon fontSize="small" />;
  }
};

const AdminCalendar: React.FC = () => {
  const theme = useTheme();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [openEventDialog, setOpenEventDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({
    title: '',
    description: '',
    startDate: new Date(),
    endDate: new Date(),
    type: 'academic',
    allDay: true,
  });

  // Mock function to fetch calendar events from API
  const fetchEvents = async () => {
    setLoading(true);
    try {
      // In a real implementation, this would call the API
      // const response = await api.get('/admin/calendar-events');
      
      // For now, using mock data
      const mockEvents: CalendarEvent[] = [
        {
          id: '1',
          title: 'First Term Begins',
          description: 'Academic calendar starts',
          startDate: new Date(currentDate.getFullYear(), currentDate.getMonth(), 5),
          type: 'academic',
          allDay: true,
          location: 'School Campus'
        },
        {
          id: '2',
          title: 'Mid-term Exams',
          description: 'Mid-term examinations for all classes',
          startDate: new Date(currentDate.getFullYear(), currentDate.getMonth(), 15),
          endDate: new Date(currentDate.getFullYear(), currentDate.getMonth(), 20),
          type: 'exam',
          allDay: true,
          location: 'Examination Hall'
        },
        {
          id: '3',
          title: 'Teachers Meeting',
          description: 'Monthly staff meeting',
          startDate: new Date(currentDate.getFullYear(), currentDate.getMonth(), 10),
          type: 'meeting',
          allDay: false,
          location: 'Conference Room'
        },
        {
          id: '4',
          title: 'Independence Day',
          description: 'National Holiday',
          startDate: new Date(currentDate.getFullYear(), currentDate.getMonth(), 25),
          type: 'holiday',
          allDay: true
        },
        {
          id: '5',
          title: 'Sports Day',
          description: 'Annual sports competition',
          startDate: new Date(currentDate.getFullYear(), currentDate.getMonth(), 22),
          type: 'activity',
          allDay: true,
          location: 'Sports Complex'
        }
      ];
      
      setTimeout(() => {
        setEvents(mockEvents);
        setFilteredEvents(mockEvents);
        setLoading(false);
      }, 800);
    } catch (err: any) {
      console.error('Error fetching calendar events:', err);
      setError(err.message || 'Failed to load calendar events');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (typeFilter === 'all') {
      setFilteredEvents(events);
    } else {
      setFilteredEvents(events.filter(event => event.type === typeFilter));
    }
  }, [events, typeFilter]);

  // Calendar navigation handlers
  const handlePreviousMonth = () => {
    setCurrentDate(prevDate => subMonths(prevDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prevDate => addMonths(prevDate, 1));
  };

  const handleTodayClick = () => {
    setCurrentDate(new Date());
  };

  // Event handlers
  const handleOpenEventDialog = (event?: CalendarEvent) => {
    if (event) {
      setSelectedEvent(event);
      setIsEditing(true);
      setNewEvent({
        ...event,
        startDate: new Date(event.startDate),
        endDate: event.endDate ? new Date(event.endDate) : undefined,
      });
    } else {
      setSelectedEvent(null);
      setIsEditing(false);
      setNewEvent({
        title: '',
        description: '',
        startDate: new Date(),
        endDate: new Date(),
        type: 'academic',
        allDay: true,
      });
    }
    setOpenEventDialog(true);
  };

  const handleCloseEventDialog = () => {
    setOpenEventDialog(false);
    setSelectedEvent(null);
  };

  const handleOpenDeleteDialog = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setOpenDeleteDialog(true);
  };

  const handleDeleteEvent = () => {
    if (selectedEvent) {
      // In a real implementation, this would call an API endpoint
      // await api.delete(`/admin/calendar-events/${selectedEvent.id}`);
      
      // For now, just update the state
      setEvents(prevEvents => prevEvents.filter(e => e.id !== selectedEvent.id));
      setOpenDeleteDialog(false);
      setSelectedEvent(null);
    }
  };

  const handleFormChange = (name: string, value: any) => {
    setNewEvent(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveEvent = () => {
    if (!newEvent.title || !newEvent.startDate) {
      setError('Title and start date are required');
      return;
    }

    // In a real implementation, this would call the API to create or update the event
    // const response = await api.post('/admin/calendar-events', newEvent);
    
    // For now, just update the state
    if (isEditing && selectedEvent) {
      setEvents(prevEvents => 
        prevEvents.map(event => 
          event.id === selectedEvent.id 
            ? { ...event, ...newEvent, id: selectedEvent.id } as CalendarEvent
            : event
        )
      );
    } else {
      // Generate a mock ID
      const newId = `event-${Date.now()}`;
      setEvents(prevEvents => [
        ...prevEvents, 
        { ...newEvent, id: newId } as CalendarEvent
      ]);
    }
    
    handleCloseEventDialog();
  };

  // Create calendar grid
  const renderCalendarGrid = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = monthStart;
    const endDate = monthEnd;
    
    const dateFormat = "d";
    const days = [];
    
    const startDay = getDay(monthStart);
    
    // Create header row with day names
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayRow = dayNames.map(day => (
      <Box 
        key={day} 
        sx={{ 
          width: '14.2%', 
          padding: 1, 
          textAlign: 'center',
          fontWeight: 'bold',
          color: theme.palette.text.secondary
        }}
      >
        {day}
      </Box>
    ));
    days.push(
      <Box key="header" sx={{ display: 'flex', borderBottom: `1px solid ${theme.palette.divider}` }}>
        {dayRow}
      </Box>
    );
    
    // Create calendar cells
    let daysInMonth = eachDayOfInterval({
      start: startDate,
      end: endDate
    });
    
    // Add days from previous month to fill the first row
    const prevMonthDays = [];
    for (let i = 0; i < startDay; i++) {
      prevMonthDays.push(<Box 
        key={`prev-${i}`} 
        sx={{ 
          width: '14.2%',
          height: 100, 
          padding: 1,
          borderRight: `1px solid ${theme.palette.divider}`,
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.action.hover,
          opacity: 0.5
        }} 
      />);
    }
    
    // Add current month days
    const monthDays = daysInMonth.map(day => {
      // Get events for this day
      const dayEvents = events.filter(event => {
        const eventStart = new Date(event.startDate);
        const eventEnd = event.endDate ? new Date(event.endDate) : eventStart;
        
        // Check if this day falls within the event dates
        const date = new Date(day);
        return (date >= eventStart && date <= eventEnd);
      });
      
      return (
        <Box 
          key={day.toString()} 
          sx={{ 
            width: '14.2%',
            height: 100,
            padding: 1,
            borderRight: `1px solid ${theme.palette.divider}`,
            borderBottom: `1px solid ${theme.palette.divider}`,
            backgroundColor: isSameDay(day, new Date()) 
              ? `${theme.palette.primary.main}15` 
              : 'transparent',
            position: 'relative',
            overflow: 'hidden',
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
            }
          }}
        >
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: isSameDay(day, new Date()) ? 'bold' : 'normal',
              color: isSameDay(day, new Date()) ? theme.palette.primary.main : 'inherit',
              marginBottom: 1
            }}
          >
            {format(day, dateFormat)}
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {dayEvents.slice(0, 3).map((event, index) => (
              <Tooltip key={event.id} title={event.title}>
                <Chip
                  label={event.title}
                  size="small"
                  onClick={() => handleOpenEventDialog(event)}
                  sx={{ 
                    backgroundColor: getEventColor(event.type, theme),
                    color: '#fff',
                    fontSize: '0.7rem',
                    height: 20,
                    maxWidth: '100%',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    '.MuiChip-label': {
                      padding: '0 6px'
                    }
                  }}
                  icon={
                    <Box sx={{ color: '#fff', display: 'flex', alignItems: 'center' }}>
                      {getEventIcon(event.type)}
                    </Box>
                  }
                />
              </Tooltip>
            ))}
            {dayEvents.length > 3 && (
              <Typography variant="caption" color="text.secondary">
                +{dayEvents.length - 3} more
              </Typography>
            )}
          </Box>
        </Box>
      );
    });
    
    // Combine all days
    const allDays = [...prevMonthDays, ...monthDays];
    
    // Group days into weeks
    const rows = [];
    let cells: React.ReactNode[] = [];
    
    allDays.forEach((day, i) => {
      if (i % 7 !== 0) {
        cells.push(day);
      } else {
        rows.push(
          <Box key={i} sx={{ display: 'flex' }}>
            {cells}
          </Box>
        );
        cells = [day];
      }
    });
    
    // Add the last row
    if (cells.length > 0) {
      // Fill in the remaining days of the week if needed
      while (cells.length < 7) {
        cells.push(
          <Box 
            key={`next-${cells.length}`} 
            sx={{ 
              width: '14.2%',
              height: 100, 
              padding: 1,
              borderRight: `1px solid ${theme.palette.divider}`,
              borderBottom: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.action.hover,
              opacity: 0.5
            }} 
          />
        );
      }
      rows.push(
        <Box key={allDays.length} sx={{ display: 'flex' }}>
          {cells}
        </Box>
      );
    }
    
    days.push(...rows);
    
    return (
      <Box 
        sx={{ 
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 1,
          overflow: 'hidden',
          backgroundColor: theme.palette.background.paper
        }}
      >
        {days}
      </Box>
    );
  };

  return (
    <Box>
      <PageHeader
        title="School Calendar"
        subtitle="View and manage school events and schedules"
      />
      
      {error && (
        <Alert severity="error" sx={{ mt: 2, mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {/* Calendar Header */}
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={handlePreviousMonth} size="small">
            <ChevronLeftIcon />
          </IconButton>
          
          <Typography variant="h5" fontWeight="medium">
            {format(currentDate, 'MMMM yyyy')}
          </Typography>
          
          <IconButton onClick={handleNextMonth} size="small">
            <ChevronRightIcon />
          </IconButton>
          
          <Button 
            variant="outlined" 
            size="small" 
            onClick={handleTodayClick}
            sx={{ ml: 1 }}
          >
            Today
          </Button>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="event-type-filter-label">Event Type</InputLabel>
            <Select
              labelId="event-type-filter-label"
              value={typeFilter}
              label="Event Type"
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <MenuItem value="all">All Events</MenuItem>
              <MenuItem value="academic">Academic</MenuItem>
              <MenuItem value="holiday">Holiday</MenuItem>
              <MenuItem value="exam">Exam</MenuItem>
              <MenuItem value="activity">Activity</MenuItem>
              <MenuItem value="meeting">Meeting</MenuItem>
            </Select>
          </FormControl>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenEventDialog()}
          >
            Add Event
          </Button>
        </Box>
      </Box>
      
      {/* Calendar View */}
      {loading ? (
        <Box sx={{ width: '100%', mt: 4 }}>
          <LinearProgress />
          <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
            Loading calendar events...
          </Typography>
        </Box>
      ) : (
        <Paper elevation={2} sx={{ p: 0, borderRadius: 2, overflow: 'hidden' }}>
          {renderCalendarGrid()}
        </Paper>
      )}
      
      {/* Event list for the month */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Upcoming Events
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2}>
          {filteredEvents.length === 0 ? (
            <Grid item xs={12}>
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary">
                  No events found for the selected criteria.
                </Typography>
              </Paper>
            </Grid>
          ) : (
            filteredEvents
              .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
              .map(event => (
                <Grid item xs={12} sm={6} md={4} key={event.id}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      borderLeft: `4px solid ${getEventColor(event.type, theme)}`,
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4
                      }
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Box 
                            sx={{ 
                              color: getEventColor(event.type, theme),
                              display: 'flex'
                            }}
                          >
                            {getEventIcon(event.type)}
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                          </Typography>
                        </Box>
                        
                        <Box>
                          <IconButton 
                            size="small" 
                            onClick={() => handleOpenEventDialog(event)}
                            sx={{ color: theme.palette.primary.main }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            onClick={() => handleOpenDeleteDialog(event)}
                            sx={{ color: theme.palette.error.main }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Box>
                      
                      <Typography variant="subtitle1" fontWeight="medium">
                        {event.title}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {event.description}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        <Typography variant="body2">
                          <strong>Date:</strong> {format(new Date(event.startDate), 'MMM dd, yyyy')}
                          {event.endDate && ` - ${format(new Date(event.endDate), 'MMM dd, yyyy')}`}
                        </Typography>
                        
                        {event.location && (
                          <Typography variant="body2">
                            <strong>Location:</strong> {event.location}
                          </Typography>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))
          )}
        </Grid>
      </Box>
      
      {/* Create/Edit Event Dialog */}
      <Dialog open={openEventDialog} onClose={handleCloseEventDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {isEditing ? 'Edit Event' : 'Add New Event'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Event Title"
              fullWidth
              value={newEvent.title || ''}
              onChange={(e) => handleFormChange('title', e.target.value)}
              required
            />
            
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={newEvent.description || ''}
              onChange={(e) => handleFormChange('description', e.target.value)}
            />
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Start Date"
                  value={newEvent.startDate ? new Date(newEvent.startDate) : null}
                  onChange={(newValue) => handleFormChange('startDate', newValue)}
                  slotProps={{ textField: { fullWidth: true, required: true } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="End Date"
                  value={newEvent.endDate ? new Date(newEvent.endDate) : null}
                  onChange={(newValue) => handleFormChange('endDate', newValue)}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
            </Grid>
            
            <FormControl fullWidth>
              <InputLabel id="event-type-label">Event Type</InputLabel>
              <Select
                labelId="event-type-label"
                value={newEvent.type || 'academic'}
                label="Event Type"
                onChange={(e) => handleFormChange('type', e.target.value)}
              >
                <MenuItem value="academic">Academic</MenuItem>
                <MenuItem value="holiday">Holiday</MenuItem>
                <MenuItem value="exam">Exam</MenuItem>
                <MenuItem value="activity">Activity</MenuItem>
                <MenuItem value="meeting">Meeting</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              label="Location"
              fullWidth
              value={newEvent.location || ''}
              onChange={(e) => handleFormChange('location', e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEventDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveEvent}>
            {isEditing ? 'Update' : 'Create'} Event
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the event "{selectedEvent?.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeleteEvent}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminCalendar; 