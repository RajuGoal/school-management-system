// @ts-ignore
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Alert,
  Stack,
  useTheme,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  CircularProgress,
  Backdrop,
  Tooltip,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  School as SchoolIcon,
  CalendarToday as CalendarIcon,
  Badge as BadgeIcon,
  Bloodtype as BloodtypeIcon,
  Edit as EditIcon,
  ContactEmergency as EmergencyIcon,
  AccountCircle as AccountCircleIcon,
  PhotoCamera as PhotoCameraIcon,
  CloudUpload as CloudUploadIcon,
  Assignment as AssignmentIcon,
  BarChart as BarChartIcon,
  EventAvailable as EventAvailableIcon,
  ContactPhone as ContactPhoneIcon,
  AccessTime as AccessTimeIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { format } from 'date-fns';
import { alpha } from '@mui/material/styles';

interface StudentProfileData {
  _id: string;
  name: string;
  rollNumber: string;
  gender: string;
  dateOfBirth: string;
  joinDate: string;
  grade: string;
  address: string;
  email: string;
  phone: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  bloodGroup: string;
  medicalConditions?: string;
  emergencyContact: string;
  profileImage?: string;
  attendance?: {
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };
  subjects?: Array<{
    name: string;
    grade?: string;
    teacher: string;
  }>;
  fees?: Array<{
    type: string;
    amount: number;
    status: 'Paid' | 'Unpaid';
    date?: string;
    dueDate?: string;
  }>;
}

interface EditProfileData {
  phone: string;
  address: string;
  emergencyContact: string;
}

const StudentProfile: React.FC = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [profileData, setProfileData] = useState<StudentProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<EditProfileData>({
    phone: '',
    address: '',
    emergencyContact: '',
  });
  const [updating, setUpdating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Fetch profile data
  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const response = await api.get<StudentProfileData>('/students/profile');
      
      if (response.success && response.data) {
        setProfileData(response.data);
        
        // Initialize edit form with current data
        setEditData({
          phone: response.data.phone || '',
          address: response.data.address || '',
          emergencyContact: response.data.emergencyContact || '',
        });
      } else {
        setError(response.error || 'Failed to load profile data');
      }
    } catch (err: any) {
      console.error('Error fetching profile data:', err);
      setError(err.message || 'An error occurred while fetching profile data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle profile refresh
  const handleRefresh = () => {
    setRefreshing(true);
    setError(null);
    fetchProfileData();
  };

  // Format date
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMMM dd, yyyy');
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Handle opening edit dialog
  const handleOpenEditDialog = () => {
    if (profileData) {
      setEditData({
        phone: profileData.phone || '',
        address: profileData.address || '',
        emergencyContact: profileData.emergencyContact || '',
      });
      setIsEditing(true);
    }
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit profile updates
  const handleSubmitEdit = async () => {
    if (!profileData) return;
    
    try {
      setUpdating(true);
      const response = await api.put<StudentProfileData>(`/students/${profileData._id}`, {
        ...editData
      });
      
      if (response.success) {
        setProfileData(prev => prev ? { ...prev, ...editData } : null);
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
      } else {
        setError(response.error || 'Failed to update profile');
      }
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError(err.message || 'An error occurred while updating profile');
    } finally {
      setUpdating(false);
    }
  };

  // Trigger file input click for profile image upload
  const handleImageUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Handle file upload for profile image
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !profileData) {
      return;
    }

    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('profileImage', file);

    try {
      setUploadingImage(true);
      
      // Upload the image
      const response = await api.put<{ profileImage: string }>(`/students/${profileData._id}/profile-image`, formData);
      
      if (response.success && response.data) {
        // Update profile data with the new image URL
        setProfileData(prev => prev ? {
          ...prev,
          profileImage: response.data?.profileImage || prev.profileImage
        } : null);
        
        setSuccess('Profile picture updated successfully!');
      } else {
        setError(response.error || 'Failed to upload profile picture');
      }
    } catch (err: any) {
      console.error('Error uploading profile image:', err);
      setError(err.message || 'An error occurred while uploading profile picture');
    } finally {
      setUploadingImage(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Clear alerts
  const handleCloseAlert = () => {
    setError(null);
    setSuccess(null);
  };

  if (loading && !refreshing) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
          Loading profile information...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <PageHeader title="My Profile" subtitle="View and manage your account details" />
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader title="My Profile" subtitle="View and manage your account details" />

      {/* Success and Error notifications */}
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseAlert} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseAlert} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      {/* Profile Edit Dialog */}
      <Dialog open={isEditing} onClose={() => setIsEditing(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              margin="normal"
              label="Phone Number"
              name="phone"
              value={editData.phone}
              onChange={handleInputChange}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Address"
              name="address"
              value={editData.address}
              onChange={handleInputChange}
              multiline
              rows={3}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Emergency Contact"
              name="emergencyContact"
              value={editData.emergencyContact}
              onChange={handleInputChange}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsEditing(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmitEdit} 
            color="primary" 
            variant="contained" 
            disabled={updating}
            startIcon={updating ? <CircularProgress size={20} /> : null}
          >
            {updating ? 'Updating...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Hidden file input for profile image upload */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={handleFileChange}
      />

      {/* Image Upload Backdrop */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={uploadingImage}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <CircularProgress color="inherit" />
          <Typography sx={{ mt: 2 }}>Uploading profile image...</Typography>
        </Box>
      </Backdrop>

      {!profileData ? (
        <Alert severity="warning" sx={{ mt: 3 }}>
          Profile information not found. Please contact the administrator.
        </Alert>
      ) : (
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {/* Profile Summary Card */}
          <Grid item xs={12} md={4}>
            <Card elevation={2} sx={{ borderRadius: 2 }}>
              <CardContent sx={{ py: 3, textAlign: 'center', position: 'relative' }}>
                <Box sx={{ position: 'absolute', top: 10, right: 10 }}>
                  <Tooltip title="Refresh profile data">
                    <IconButton 
                      onClick={handleRefresh} 
                      size="small"
                      color="primary"
                      disabled={refreshing}
                    >
                      <RefreshIcon 
                        sx={{ 
                          animation: refreshing ? 'spin 1s linear infinite' : 'none',
                          '@keyframes spin': {
                            '0%': { transform: 'rotate(0deg)' },
                            '100%': { transform: 'rotate(360deg)' },
                          }
                        }} 
                      />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                  <Avatar
                    src={profileData.profileImage}
                    sx={{
                      width: 120,
                      height: 120,
                      margin: '0 auto',
                      backgroundColor: theme.palette.primary.main,
                      mb: 2,
                      fontSize: '3rem',
                      border: `4px solid ${theme.palette.background.paper}`,
                      boxShadow: theme.shadows[3]
                    }}
                  >
                    {profileData.name.charAt(0)}
                  </Avatar>
                  <Tooltip title="Upload profile picture">
                    <IconButton
                      sx={{
                        position: 'absolute',
                        bottom: 10,
                        right: 0,
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        '&:hover': {
                          backgroundColor: theme.palette.primary.light,
                          color: 'white'
                        }
                      }}
                      size="small"
                      onClick={handleImageUploadClick}
                    >
                      <PhotoCameraIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  {profileData.name}
                </Typography>

                <Typography
                  variant="body1"
                  color="text.secondary"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}
                >
                  <BadgeIcon fontSize="small" />
                  Roll No: {profileData.rollNumber}
                </Typography>

                <Chip
                  icon={<SchoolIcon />}
                  label={`Grade ${profileData.grade}`}
                  color="primary"
                  sx={{ mt: 1 }}
                />

                <Divider sx={{ my: 2 }} />

                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon fontSize="small" color="action" />
                    <Typography variant="body2" align="left">
                      {profileData.email}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PhoneIcon fontSize="small" color="action" />
                    <Typography variant="body2" align="left">
                      {profileData.phone}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarIcon fontSize="small" color="action" />
                    <Typography variant="body2" align="left">
                      Birth Date: {formatDate(profileData.dateOfBirth)}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTimeIcon fontSize="small" color="action" />
                    <Typography variant="body2" align="left">
                      Joined: {formatDate(profileData.joinDate)}
                    </Typography>
                  </Box>
                </Stack>

                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<EditIcon />}
                  fullWidth
                  sx={{ mt: 3 }}
                  onClick={handleOpenEditDialog}
                >
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Attendance Summary Card */}
            <Card elevation={2} sx={{ borderRadius: 2, mt: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EventAvailableIcon color="primary" />
                  Attendance Summary
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Overall Attendance
                    </Typography>
                    <Typography variant="body1" fontWeight="bold">
                      {profileData.attendance?.percentage || 0}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={profileData.attendance?.percentage || 0}
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      mb: 2,
                      bgcolor: theme.palette.grey[200]
                    }}
                    color={
                      (profileData.attendance?.percentage || 0) > 90
                        ? 'success'
                        : (profileData.attendance?.percentage || 0) > 75
                        ? 'primary'
                        : 'error'
                    }
                  />

                  <Grid container spacing={2}>
                    <Grid item xs={4}>
                      <Paper 
                        elevation={0} 
                        sx={{ 
                          p: 1, 
                          textAlign: 'center',
                          backgroundColor: alpha(theme.palette.success.main, 0.1),
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 1,
                        }}
                      >
                        <Typography variant="h6" color="success.main">
                          {profileData.attendance?.present || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Present
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={4}>
                      <Paper 
                        elevation={0} 
                        sx={{ 
                          p: 1, 
                          textAlign: 'center',
                          backgroundColor: alpha(theme.palette.error.main, 0.1),
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 1,
                        }}
                      >
                        <Typography variant="h6" color="error.main">
                          {profileData.attendance?.absent || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Absent
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={4}>
                      <Paper 
                        elevation={0} 
                        sx={{ 
                          p: 1, 
                          textAlign: 'center',
                          backgroundColor: alpha(theme.palette.warning.main, 0.1),
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 1,
                        }}
                      >
                        <Typography variant="h6" color="warning.main">
                          {profileData.attendance?.late || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Late
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Personal Information */}
          <Grid item xs={12} md={8}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card elevation={2} sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PersonIcon color="primary" />
                      Personal Information
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Full Name
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.name}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Gender
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.gender}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Date of Birth
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {formatDate(profileData.dateOfBirth)}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Blood Group
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.bloodGroup || 'Not specified'}
                        </Typography>
                      </Grid>

                      <Grid item xs={12}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Address
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.address}
                        </Typography>
                      </Grid>

                      {profileData.medicalConditions && (
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" color="text.secondary">
                            Medical Conditions
                          </Typography>
                          <Typography variant="body1" gutterBottom>
                            {profileData.medicalConditions}
                          </Typography>
                        </Grid>
                      )}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Academic Information */}
              <Grid item xs={12}>
                <Card elevation={2} sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SchoolIcon color="primary" />
                      Academic Information
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Grade
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.grade}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Roll Number
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.rollNumber}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Admission Date
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {formatDate(profileData.joinDate)}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Attendance
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1">
                            {profileData.attendance?.percentage || 0}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={profileData.attendance?.percentage || 0}
                            sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                            color={
                              (profileData.attendance?.percentage || 0) > 90
                                ? 'success'
                                : (profileData.attendance?.percentage || 0) > 75
                                ? 'primary'
                                : 'error'
                            }
                          />
                        </Box>
                      </Grid>
                    </Grid>

                    {/* Subjects */}
                    {profileData.subjects && profileData.subjects.length > 0 && (
                      <Box sx={{ mt: 3 }}>
                        <Typography variant="subtitle1" gutterBottom>
                          Subject Information
                        </Typography>
                        <Grid container spacing={1}>
                          {profileData.subjects.map((subject, index) => (
                            <Grid item xs={12} sm={6} md={4} key={index}>
                              <Paper
                                elevation={0}
                                sx={{
                                  p: 1.5,
                                  border: `1px solid ${theme.palette.divider}`,
                                  borderRadius: 1,
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                }}
                              >
                                <Typography variant="subtitle2" color="primary.main">
                                  {subject.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Teacher: {subject.teacher}
                                </Typography>
                                {subject.grade && (
                                  <Typography variant="body2" color="text.secondary">
                                    Grade: {subject.grade}
                                  </Typography>
                                )}
                              </Paper>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* Parent/Guardian Information */}
              <Grid item xs={12}>
                <Card elevation={2} sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccountCircleIcon color="primary" />
                      Parent/Guardian Information
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Parent/Guardian Name
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.parentName}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Email
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.parentEmail}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Phone
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.parentPhone}
                        </Typography>
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Emergency Contact
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {profileData.emergencyContact}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Fees Information */}
              {profileData.fees && profileData.fees.length > 0 && (
                <Grid item xs={12}>
                  <Card elevation={2} sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BarChartIcon color="primary" />
                        Fee Information
                      </Typography>
                      <Divider sx={{ mb: 2 }} />

                      {profileData.fees.map((fee, index) => (
                        <Paper
                          key={index}
                          elevation={0}
                          sx={{
                            p: 2,
                            mb: index < profileData.fees!.length - 1 ? 2 : 0,
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 1,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <Box>
                            <Typography variant="subtitle2">{fee.type}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              Amount: ${fee.amount}
                            </Typography>
                            {fee.dueDate && (
                              <Typography variant="caption" color="text.secondary">
                                Due Date: {formatDate(fee.dueDate)}
                              </Typography>
                            )}
                          </Box>
                          <Chip
                            label={fee.status}
                            color={fee.status === 'Paid' ? 'success' : 'error'}
                            size="small"
                          />
                        </Paper>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default StudentProfile; 