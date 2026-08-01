import React, { useState } from 'react';
import {
  Box,
  Card,
  Divider,
  Grid,
  Typography,
  Switch,
  List,
  ListItem,
  ListItemText,
  TextField,
  Button,
  Tab,
  Tabs,
  Paper,
  FormControlLabel,
  Alert,
  Snackbar,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  useTheme,
  RadioGroup,
  Radio,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Backdrop,
  CircularProgress,
  Avatar,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Palette as PaletteIcon,
  Language as LanguageIcon,
  Email as EmailIcon,
  School as SchoolIcon,
  Save as SaveIcon,
  CloudUpload as CloudUploadIcon,
  AccessTime as AccessTimeIcon,
  CalendarMonth as CalendarIcon,
  Lock as LockIcon,
  ExpandMore as ExpandMoreIcon,
  Backup as BackupIcon,
  DataObject as DataObjectIcon,
  Tune as TuneIcon,
  DeleteForever as DeleteIcon,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';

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
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const Settings: React.FC = () => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  // General Settings
  const [schoolName, setSchoolName] = useState('North Valley High School');
  const [schoolLogo, setSchoolLogo] = useState<File | null>(null);
  const [schoolWebsite, setSchoolWebsite] = useState('www.northvalleyhigh.edu');
  const [schoolEmail, setSchoolEmail] = useState('admin@northvalleyhigh.edu');
  const [schoolPhone, setSchoolPhone] = useState('+1 (555) 123-4567');
  const [schoolAddress, setSchoolAddress] = useState('123 Education Lane, Knowledge City');
  
  // Notification Settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailDigest, setEmailDigest] = useState('daily');
  
  // Appearance Settings
  const [darkMode, setDarkMode] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('blue');
  const [density, setDensity] = useState('comfortable');
  const [language, setLanguage] = useState('en');
  const [timeFormat, setTimeFormat] = useState('12h');
  const [dateFormat, setDateFormat] = useState('MM/DD/YYYY');
  
  // Security Settings
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [passwordExpiry, setPasswordExpiry] = useState(90);
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [loginAttempts, setLoginAttempts] = useState(5);
  
  // Academic Settings
  const [academicYearStart, setAcademicYearStart] = useState('September');
  const [gradingSystem, setGradingSystem] = useState('letter');
  const [attendanceSystem, setAttendanceSystem] = useState('daily');
  const [weekendDays, setWeekendDays] = useState('satSun');
  
  // Handle tab change
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  // Handle save settings
  const handleSaveSettings = () => {
    setSaving(true);
    
    // Simulate API call
    setTimeout(() => {
      setSaving(false);
      setSuccessMessage('Settings saved successfully');
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    }, 1500);
  };
  
  // Handle logo upload
  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSchoolLogo(event.target.files[0]);
    }
  };
  
  return (
    <Box>
      {/* Notifications */}
      <Snackbar 
        open={!!successMessage} 
        autoHideDuration={3000} 
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSuccessMessage('')} 
          severity="success" 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
      
      <Snackbar 
        open={!!errorMessage} 
        autoHideDuration={3000} 
        onClose={() => setErrorMessage('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setErrorMessage('')} 
          severity="error" 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
      
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={saving}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
      
      <PageHeader
        title="System Settings"
        subtitle="Configure and customize your school management system"
      />
      
      <Card sx={{ borderRadius: 2, mb: 4, overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="settings tabs"
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              '& .MuiTab-root': {
                minHeight: 64,
                textTransform: 'none',
                fontSize: '0.9rem',
              }
            }}
          >
            <Tab icon={<SchoolIcon />} label="General" iconPosition="start" />
            <Tab icon={<NotificationsIcon />} label="Notifications" iconPosition="start" />
            <Tab icon={<PaletteIcon />} label="Appearance" iconPosition="start" />
            <Tab icon={<SecurityIcon />} label="Security" iconPosition="start" />
            <Tab icon={<CalendarIcon />} label="Academic" iconPosition="start" />
            <Tab icon={<BackupIcon />} label="Backup & Data" iconPosition="start" />
          </Tabs>
        </Box>
        
        {/* General Settings Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SchoolIcon color="primary" /> School Information
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 3 }}>
                    <TextField
                      fullWidth
                      label="School Name"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      variant="outlined"
                      margin="normal"
                      helperText="Official name of your school or institution"
                    />
                    <TextField
                      fullWidth
                      label="Website"
                      value={schoolWebsite}
                      onChange={(e) => setSchoolWebsite(e.target.value)}
                      variant="outlined"
                      margin="normal"
                      helperText="School's official website URL"
                    />
                    <TextField
                      fullWidth
                      label="Email Address"
                      value={schoolEmail}
                      onChange={(e) => setSchoolEmail(e.target.value)}
                      variant="outlined"
                      margin="normal"
                      helperText="Main contact email for the school"
                    />
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={schoolPhone}
                      onChange={(e) => setSchoolPhone(e.target.value)}
                      variant="outlined"
                      margin="normal"
                      helperText="Main contact phone number"
                    />
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    height: '100%',
                    p: 2,
                    border: `1px dashed ${theme.palette.divider}`,
                    borderRadius: 2
                  }}>
                    <Box sx={{ mb: 2, textAlign: 'center' }}>
                      {schoolLogo ? (
                        <Box 
                          component="img" 
                          src={URL.createObjectURL(schoolLogo)} 
                          alt="School Logo"
                          sx={{ 
                            width: 150,
                            height: 150,
                            objectFit: 'contain',
                            borderRadius: 2,
                            mb: 2
                          }}
                        />
                      ) : (
                        <Avatar
                          sx={{
                            width: 150,
                            height: 150,
                            fontSize: '4rem',
                            mb: 2,
                            bgcolor: theme.palette.primary.light
                          }}
                        >
                          <SchoolIcon sx={{ fontSize: 80 }} />
                        </Avatar>
                      )}
                      <Typography variant="subtitle1" gutterBottom fontWeight="medium">
                        School Logo
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        Upload your school logo (PNG or JPEG, max 2MB)
                      </Typography>
                    </Box>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<CloudUploadIcon />}
                    >
                      Upload Logo
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleLogoUpload}
                      />
                    </Button>
                  </Box>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="School Address"
                    value={schoolAddress}
                    onChange={(e) => setSchoolAddress(e.target.value)}
                    variant="outlined"
                    margin="normal"
                    helperText="Complete physical address of the school"
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>
            </Paper>
            
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TuneIcon color="primary" /> System Configuration
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel id="language-label">System Language</InputLabel>
                    <Select
                      labelId="language-label"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      label="System Language"
                    >
                      <MenuItem value="en">English</MenuItem>
                      <MenuItem value="es">Spanish</MenuItem>
                      <MenuItem value="fr">French</MenuItem>
                      <MenuItem value="de">German</MenuItem>
                      <MenuItem value="hi">Hindi</MenuItem>
                      <MenuItem value="ar">Arabic</MenuItem>
                      <MenuItem value="zh">Chinese</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel id="date-format-label">Date Format</InputLabel>
                    <Select
                      labelId="date-format-label"
                      value={dateFormat}
                      onChange={(e) => setDateFormat(e.target.value)}
                      label="Date Format"
                    >
                      <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                      <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                      <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                      <MenuItem value="YYYY/MM/DD">YYYY/MM/DD</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel id="time-format-label">Time Format</InputLabel>
                    <Select
                      labelId="time-format-label"
                      value={timeFormat}
                      onChange={(e) => setTimeFormat(e.target.value)}
                      label="Time Format"
                    >
                      <MenuItem value="12h">12-hour (AM/PM)</MenuItem>
                      <MenuItem value="24h">24-hour</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel id="density-label">Interface Density</InputLabel>
                    <Select
                      labelId="density-label"
                      value={density}
                      onChange={(e) => setDensity(e.target.value)}
                      label="Interface Density"
                    >
                      <MenuItem value="comfortable">Comfortable</MenuItem>
                      <MenuItem value="compact">Compact</MenuItem>
                      <MenuItem value="spacious">Spacious</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        </TabPanel>
        
        {/* Notifications Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EmailIcon color="primary" /> Email Notifications
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={7}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Enable Email Notifications" 
                        secondary="Receive important updates and alerts via email"
                      />
                      <Switch
                        checked={emailNotifications}
                        onChange={(e) => setEmailNotifications(e.target.checked)}
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Student Attendance Alerts" 
                        secondary="Get notified when a student is marked absent"
                      />
                      <Switch
                        checked={true}
                        color="primary"
                        disabled={!emailNotifications}
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Exam Results" 
                        secondary="Receive notifications when exam results are published"
                      />
                      <Switch
                        checked={true}
                        color="primary"
                        disabled={!emailNotifications}
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Fee Payment Reminders" 
                        secondary="Send reminders for upcoming and overdue payments"
                      />
                      <Switch
                        checked={true}
                        color="primary"
                        disabled={!emailNotifications}
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="System Announcements" 
                        secondary="Important announcements from administration"
                      />
                      <Switch
                        checked={true}
                        color="primary"
                        disabled={!emailNotifications}
                      />
                    </ListItem>
                  </List>
                </Grid>
                
                <Grid item xs={12} md={5}>
                  <Box sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2, p: 2, mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Email Digest Frequency
                    </Typography>
                    <FormControl component="fieldset" disabled={!emailNotifications}>
                      <RadioGroup
                        value={emailDigest}
                        onChange={(e) => setEmailDigest(e.target.value)}
                      >
                        <FormControlLabel value="realtime" control={<Radio />} label="Real-time (Immediate)" />
                        <FormControlLabel value="daily" control={<Radio />} label="Daily Digest" />
                        <FormControlLabel value="weekly" control={<Radio />} label="Weekly Digest" />
                      </RadioGroup>
                    </FormControl>
                  </Box>
                  
                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      Email templates can be customized in the Communication Templates section.
                    </Typography>
                  </Alert>
                </Grid>
              </Grid>
            </Paper>
            
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <NotificationsIcon color="primary" /> In-App & Push Notifications
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Enable Push Notifications" 
                        secondary="Receive real-time alerts on your device"
                      />
                      <Switch
                        checked={pushNotifications}
                        onChange={(e) => setPushNotifications(e.target.checked)}
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="In-App Notifications" 
                        secondary="Show notifications within the application"
                      />
                      <Switch
                        checked={true}
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Desktop Notifications" 
                        secondary="Show notifications on desktop when app is running"
                      />
                      <Switch
                        checked={true}
                        color="primary"
                        disabled={!pushNotifications}
                      />
                    </ListItem>
                  </List>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="SMS Notifications" 
                        secondary="Receive critical alerts via text message"
                      />
                      <Switch
                        checked={smsNotifications}
                        onChange={(e) => setSmsNotifications(e.target.checked)}
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Emergency Alerts Only" 
                        secondary="Only send SMS for emergency situations"
                      />
                      <Switch
                        checked={true}
                        color="primary"
                        disabled={!smsNotifications}
                      />
                    </ListItem>
                  </List>
                  
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      SMS notifications may incur additional charges based on your service provider.
                    </Typography>
                  </Alert>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        </TabPanel>
        
        {/* Appearance Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PaletteIcon color="primary" /> Theme Settings
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Card sx={{ p: 2, border: '1px solid', borderColor: 'primary.main' }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Default Theme
                    </Typography>
                    <Box sx={{ height: 100, bgcolor: 'primary.main', mb: 2, borderRadius: 1 }} />
                    <Button variant="outlined" fullWidth>
                      Select
                    </Button>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Card sx={{ p: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Dark Theme
                    </Typography>
                    <Box sx={{ height: 100, bgcolor: 'grey.800', mb: 2, borderRadius: 1 }} />
                    <Button variant="outlined" fullWidth>
                      Select
                    </Button>
                  </Card>
                </Grid>
              </Grid>
            </Paper>
            
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TuneIcon color="primary" /> Customization
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={<Switch checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} />}
                    label="Dark Mode"
                  />
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Enable dark mode throughout the application
                  </Typography>
                  
                  <FormControlLabel
                    control={<Switch defaultChecked />}
                    label="Show Quick Actions"
                  />
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Display quick action buttons throughout the interface
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="density-select-label">Interface Density</InputLabel>
                    <Select
                      labelId="density-select-label"
                      value={density}
                      onChange={(e) => setDensity(e.target.value)}
                      label="Interface Density"
                    >
                      <MenuItem value="comfortable">Comfortable</MenuItem>
                      <MenuItem value="compact">Compact</MenuItem>
                      <MenuItem value="spacious">Spacious</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="primary-color-label">Primary Color</InputLabel>
                    <Select
                      labelId="primary-color-label"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      label="Primary Color"
                    >
                      <MenuItem value="blue">Blue</MenuItem>
                      <MenuItem value="purple">Purple</MenuItem>
                      <MenuItem value="green">Green</MenuItem>
                      <MenuItem value="orange">Orange</MenuItem>
                      <MenuItem value="red">Red</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>
            
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LanguageIcon color="primary" /> Localization
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="language-select-label">System Language</InputLabel>
                    <Select
                      labelId="language-select-label"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      label="System Language"
                    >
                      <MenuItem value="en">English</MenuItem>
                      <MenuItem value="es">Spanish</MenuItem>
                      <MenuItem value="fr">French</MenuItem>
                      <MenuItem value="de">German</MenuItem>
                      <MenuItem value="hi">Hindi</MenuItem>
                      <MenuItem value="ar">Arabic</MenuItem>
                      <MenuItem value="zh">Chinese</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="date-format-select-label">Date Format</InputLabel>
                    <Select
                      labelId="date-format-select-label"
                      value={dateFormat}
                      onChange={(e) => setDateFormat(e.target.value)}
                      label="Date Format"
                    >
                      <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                      <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                      <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                      <MenuItem value="YYYY/MM/DD">YYYY/MM/DD</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="time-format-select-label">Time Format</InputLabel>
                    <Select
                      labelId="time-format-select-label"
                      value={timeFormat}
                      onChange={(e) => setTimeFormat(e.target.value)}
                      label="Time Format"
                    >
                      <MenuItem value="12h">12-hour (AM/PM)</MenuItem>
                      <MenuItem value="24h">24-hour</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        </TabPanel>
        
        {/* Security Tab */}
        <TabPanel value={tabValue} index={3}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LockIcon color="primary" /> Authentication Settings
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Two-Factor Authentication" 
                        secondary="Enable 2FA for increased security"
                      />
                      <Switch
                        checked={twoFactorAuth}
                        onChange={(e) => setTwoFactorAuth(e.target.checked)}
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Require Strong Passwords" 
                        secondary="Enforce password complexity requirements"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                  </List>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="password-expiry-label">Password Expiration</InputLabel>
                    <Select
                      labelId="password-expiry-label"
                      value={passwordExpiry.toString()}
                      onChange={(e) => setPasswordExpiry(Number(e.target.value))}
                      label="Password Expiration"
                    >
                      <MenuItem value="30">30 days</MenuItem>
                      <MenuItem value="60">60 days</MenuItem>
                      <MenuItem value="90">90 days</MenuItem>
                      <MenuItem value="0">Never</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="login-attempts-label">Failed Login Attempts</InputLabel>
                    <Select
                      labelId="login-attempts-label"
                      value={loginAttempts.toString()}
                      onChange={(e) => setLoginAttempts(Number(e.target.value))}
                      label="Failed Login Attempts"
                    >
                      <MenuItem value="3">3 attempts</MenuItem>
                      <MenuItem value="5">5 attempts</MenuItem>
                      <MenuItem value="10">10 attempts</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Paper>
            
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccessTimeIcon color="primary" /> Session Settings
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="session-timeout-label">Session Timeout</InputLabel>
                    <Select
                      labelId="session-timeout-label"
                      value={sessionTimeout.toString()}
                      onChange={(e) => setSessionTimeout(Number(e.target.value))}
                      label="Session Timeout"
                    >
                      <MenuItem value="15">15 minutes</MenuItem>
                      <MenuItem value="30">30 minutes</MenuItem>
                      <MenuItem value="60">1 hour</MenuItem>
                      <MenuItem value="120">2 hours</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Single Sign-On" 
                        secondary="Enable single sign-on authentication"
                      />
                      <Switch
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Remember Login" 
                        secondary="Allow users to stay signed in"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </Paper>
            
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                For more advanced security settings, please contact your system administrator.
              </Typography>
            </Alert>
          </Box>
        </TabPanel>
        
        {/* Academic Tab */}
        <TabPanel value={tabValue} index={4}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarIcon color="primary" /> Academic Calendar
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="academic-year-start-label">Academic Year Start</InputLabel>
                    <Select
                      labelId="academic-year-start-label"
                      value={academicYearStart}
                      onChange={(e) => setAcademicYearStart(e.target.value)}
                      label="Academic Year Start"
                    >
                      <MenuItem value="January">January</MenuItem>
                      <MenuItem value="April">April</MenuItem>
                      <MenuItem value="June">June</MenuItem>
                      <MenuItem value="September">September</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="weekend-days-label">Weekend Days</InputLabel>
                    <Select
                      labelId="weekend-days-label"
                      value={weekendDays}
                      onChange={(e) => setWeekendDays(e.target.value)}
                      label="Weekend Days"
                    >
                      <MenuItem value="satSun">Saturday & Sunday</MenuItem>
                      <MenuItem value="friSat">Friday & Saturday</MenuItem>
                      <MenuItem value="sunOnly">Sunday Only</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Enable Semester System" 
                        secondary="Divide academic year into semesters"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Automated Year Advancement" 
                        secondary="Automatically advance students at year end"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </Paper>
            
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SchoolIcon color="primary" /> Grading & Assessment
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="grading-system-label">Grading System</InputLabel>
                    <Select
                      labelId="grading-system-label"
                      value={gradingSystem}
                      onChange={(e) => setGradingSystem(e.target.value)}
                      label="Grading System"
                    >
                      <MenuItem value="letter">Letter Grades (A, B, C)</MenuItem>
                      <MenuItem value="percentage">Percentage (0-100%)</MenuItem>
                      <MenuItem value="gpa">GPA (0.0-4.0)</MenuItem>
                      <MenuItem value="custom">Custom Scale</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="attendance-system-label">Attendance System</InputLabel>
                    <Select
                      labelId="attendance-system-label"
                      value={attendanceSystem}
                      onChange={(e) => setAttendanceSystem(e.target.value)}
                      label="Attendance System"
                    >
                      <MenuItem value="daily">Daily</MenuItem>
                      <MenuItem value="period">Per Period</MenuItem>
                      <MenuItem value="subject">Per Subject</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Show Grade Distribution" 
                        secondary="Display grade distribution charts"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Allow Grade Appeals" 
                        secondary="Students can request grade reviews"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Minimum Attendance Required" 
                        secondary="Enforce minimum attendance requirements"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                  </List>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        </TabPanel>
        
        {/* Backup & Data Tab */}
        <TabPanel value={tabValue} index={5}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BackupIcon color="primary" /> Backup Configuration
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="backup-frequency-label">Backup Frequency</InputLabel>
                    <Select
                      labelId="backup-frequency-label"
                      defaultValue="daily"
                      label="Backup Frequency"
                    >
                      <MenuItem value="daily">Daily</MenuItem>
                      <MenuItem value="weekly">Weekly</MenuItem>
                      <MenuItem value="monthly">Monthly</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="backup-retention-label">Backup Retention</InputLabel>
                    <Select
                      labelId="backup-retention-label"
                      defaultValue="30"
                      label="Backup Retention"
                    >
                      <MenuItem value="7">7 days</MenuItem>
                      <MenuItem value="30">30 days</MenuItem>
                      <MenuItem value="90">90 days</MenuItem>
                      <MenuItem value="365">1 year</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Backup Location"
                    defaultValue="s3://school-backup/northvalley"
                    margin="normal"
                    helperText="Cloud storage path for backups"
                  />
                  
                  <Box sx={{ mt: 2 }}>
                    <Button 
                      variant="outlined" 
                      startIcon={<BackupIcon />}
                      sx={{ mr: 1 }}
                    >
                      Backup Now
                    </Button>
                    <Button 
                      variant="outlined" 
                      color="secondary"
                    >
                      Restore
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
            
            <Paper elevation={0} sx={{ p: 3, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DataObjectIcon color="primary" /> Data Management
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Data Compression" 
                        secondary="Compress data to save storage space"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText 
                        primary="Data Encryption" 
                        secondary="Encrypt sensitive data"
                      />
                      <Switch
                        defaultChecked
                        color="primary"
                      />
                    </ListItem>
                  </List>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="subtitle2" color="error">Danger Zone</Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <Typography variant="body2">
                            These actions cannot be undone. Please proceed with caution.
                          </Typography>
                          <Button
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteIcon />}
                          >
                            Delete All Data
                          </Button>
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                    
                    <Alert severity="warning">
                      <Typography variant="body2">
                        Regular backups are recommended to prevent data loss.
                      </Typography>
                    </Alert>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        </TabPanel>
      </Card>
      
      <Box display="flex" justifyContent="flex-end" sx={{ mt: 3 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
          size="large"
          onClick={handleSaveSettings}
          sx={{ px: 4, py: 1 }}
        >
          Save Settings
        </Button>
      </Box>
    </Box>
  );
};

export default Settings; 