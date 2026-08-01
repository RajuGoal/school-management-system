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
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  Divider,
  LinearProgress,
  useTheme,
  Tooltip,
  Stack,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  FileCopy as FileCopyIcon,
  Folder as FolderIcon,
  PictureAsPdf as PdfIcon,
  Slideshow as SlideshowIcon,
  Upload as UploadIcon,
  VideoLibrary as VideoIcon,
  Refresh as RefreshIcon,
  Book as BookIcon,
  Share as ShareIcon,
  Link as LinkIcon,
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import api from '../../services/api';
import authService from '../../services/authService';

// Define Material type
interface Material {
  _id: string;
  title: string;
  description: string;
  type: 'document' | 'pdf' | 'presentation' | 'video' | 'other';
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
  fileUrl: string;
  fileSize: number;
  fileName: string;
  downloads: number;
  isPublic: boolean;
  shareableLink?: string;
  createdAt: string;
  updatedAt: string;
}

// Define Class type
interface ClassItem {
  _id: string;
  name: string;
  grade: number;
  section: string;
  subjects: SubjectItem[];
}

// Define Subject type
interface SubjectItem {
  _id: string;
  name: string;
}

// Material types configuration
const materialTypes = [
  { id: 'document', label: 'Document', icon: <FileCopyIcon /> },
  { id: 'pdf', label: 'PDF', icon: <PdfIcon /> },
  { id: 'presentation', label: 'Presentation', icon: <SlideshowIcon /> },
  { id: 'video', label: 'Video', icon: <VideoIcon /> },
  { id: 'other', label: 'Other', icon: <DescriptionIcon /> },
];

const TeacherMaterials: React.FC = () => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  
  const queryParams = new URLSearchParams(location.search);
  const classIdParam = queryParams.get('class');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [filteredMaterials, setFilteredMaterials] = useState<Material[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>(classIdParam || '');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadFormData, setUploadFormData] = useState({
    title: '',
    description: '',
    type: 'document',
    class: selectedClass || '',
    subject: '',
    fileSize: 0,
    fileName: '',
    fileUrl: '',
    isPublic: true,
  });
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchClasses();
    fetchMaterials();
  }, []);
  
  useEffect(() => {
    // When a class is selected, filter subjects for that class
    if (selectedClass) {
      const selectedClassObj = classes.find(c => c._id === selectedClass);
      if (selectedClassObj) {
        setSubjects(selectedClassObj.subjects || []);
        // Reset subject selection when class changes
        setUploadFormData(prev => ({
          ...prev,
          subject: ''
        }));
      }
    } else {
      setSubjects([]);
    }
  }, [selectedClass, classes]);

  useEffect(() => {
    filterMaterials();
  }, [selectedClass, searchQuery, materials]);
  
  const fetchClasses = async () => {
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.get<any>('/classes');
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch classes');
      }
      
      const classesData = response.data && Array.isArray(response.data) 
        ? response.data 
        : (response.data && Array.isArray(response.data.data) 
          ? response.data.data 
          : []);
          
      setClasses(classesData);
    } catch (err: any) {
      console.error('Error fetching classes:', err);
      setError(err.message || 'Failed to load classes. Please try again.');
    }
  };
  
  const fetchMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const endpoint = selectedClass 
        ? `/materials?class=${selectedClass}` 
        : '/materials';
      
      const response = await api.get<any>(endpoint);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch materials');
      }
      
      const materialsData = response.data && Array.isArray(response.data) 
        ? response.data 
        : (response.data && Array.isArray(response.data.data) 
          ? response.data.data 
          : []);
          
      setMaterials(materialsData);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching materials:', err);
      setError(err.message || 'Failed to load materials. Please try again.');
      setMaterials([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  const filterMaterials = () => {
    let filtered = [...materials];
    
    // Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        material =>
          material.title.toLowerCase().includes(query) ||
          material.description.toLowerCase().includes(query) ||
          material.fileName.toLowerCase().includes(query)
      );
    }
    
    setFilteredMaterials(filtered);
  };

  const handleClassChange = (event: SelectChangeEvent) => {
    const classId = event.target.value;
    setSelectedClass(classId);
    
    // Update URL query parameter
    if (classId) {
      navigate(`/teacher/materials?class=${classId}`);
    } else {
      navigate('/teacher/materials');
    }

    // Update upload form data
    setUploadFormData(prev => ({
      ...prev,
      class: classId,
    }));
    
    // Fetch materials for the selected class
    fetchMaterials();
  };
  
  const handleRefresh = () => {
    setRefreshing(true);
    fetchMaterials();
  };

  const handleUploadDialogOpen = () => {
    setOpenUploadDialog(true);
    setUploadError(null);
  };

  const handleUploadDialogClose = () => {
    setOpenUploadDialog(false);
    setUploadError(null);
    // Reset form data
    setUploadFormData({
      title: '',
      description: '',
      type: 'document',
      class: selectedClass || '',
      subject: '',
      fileSize: 0,
      fileName: '',
      fileUrl: '',
      isPublic: true,
    });
  };

  const handleUploadFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUploadFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTypeChange = (event: SelectChangeEvent) => {
    setUploadFormData(prev => ({
      ...prev,
      type: event.target.value,
    }));
  };
  
  const handleSubjectChange = (event: SelectChangeEvent) => {
    setUploadFormData(prev => ({
      ...prev,
      subject: event.target.value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (file) {
      // In a real app, this would upload the file to a server/storage service
      // For now, we'll just set the file info
      setUploadFormData(prev => ({
        ...prev,
        fileName: file.name,
        fileSize: file.size,
        fileUrl: URL.createObjectURL(file), // This is temporary and would be replaced with the actual URL from server
      }));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadLoading(true);
    setUploadError(null);
    
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      // In a real app, you would handle file upload separately
      // and then send the metadata along with the file URL
      const payload = {
        ...uploadFormData,
        // Convert fileSize to bytes
        fileSize: Number(uploadFormData.fileSize) || 0,
      };
      
      const response = await api.post<any>('/materials', payload);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to upload material');
      }
      
      // Refresh the materials list
      fetchMaterials();
      
      // Close dialog
      handleUploadDialogClose();
    } catch (err: any) {
      console.error('Error uploading material:', err);
      setUploadError(err.message || 'Failed to upload material. Please try again.');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDeleteClick = (materialId: string) => {
    setSelectedMaterial(materialId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedMaterial) return;
    
    setDeleteLoading(true);
    
    try {
      if (!authService.isAuthenticated()) {
        throw new Error('You are not authenticated. Please log in again.');
      }
      
      const response = await api.delete<any>(`/materials/${selectedMaterial}`);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to delete material');
      }
      
      // Refresh the materials list
      fetchMaterials();
      
      // Close dialog
      setDeleteDialogOpen(false);
      // Reset selected material
      setSelectedMaterial(null);
    } catch (err: any) {
      console.error('Error deleting material:', err);
      setError(err.message || 'Failed to delete material. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };
  
  const handleDownload = async (materialId: string) => {
    try {
      // In a real app, this would redirect to the file download
      // For now, we'll just increment the download count
      await api.post<any>(`/materials/${materialId}/download`, {});
      
      // Update the material in our state to reflect the new download count
      setMaterials(prev => 
        prev.map(material => 
          material._id === materialId 
            ? { ...material, downloads: material.downloads + 1 } 
            : material
        )
      );
    } catch (err: any) {
      console.error('Error tracking download:', err);
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <PdfIcon color="error" />;
      case 'presentation':
        return <SlideshowIcon color="primary" />;
      case 'video':
        return <VideoIcon color="secondary" />;
      case 'document':
        return <FileCopyIcon color="info" />;
      default:
        return <DescriptionIcon color="action" />;
    }
  };
  
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };
  
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading && !refreshing) {
    return <Loading message="Loading teaching materials..." />;
  }

  return (
    <Box>
      <PageHeader
        title="Teaching Materials"
        subtitle="Upload and manage your teaching resources"
        actionText="Upload New Material"
        onActionClick={handleUploadDialogOpen}
      />
      
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={handleRefresh}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel id="class-filter-label">Filter by Class</InputLabel>
              <Select
                labelId="class-filter-label"
                id="class-filter"
                value={selectedClass}
                onChange={handleClassChange}
                label="Filter by Class"
              >
                <MenuItem value="">All Classes</MenuItem>
                {classes.map((classItem) => (
                  <MenuItem key={classItem._id} value={classItem._id}>
                    Grade {classItem.grade} {classItem.section}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Search Materials"
              variant="outlined"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description, or filename"
            />
          </Grid>
        </Grid>
      </Paper>

      {refreshing && (
        <Box sx={{ width: '100%', mb: 2 }}>
          <LinearProgress />
        </Box>
      )}
      
      {filteredMaterials.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <BookIcon sx={{ fontSize: 70, color: 'text.secondary', opacity: 0.7, mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No teaching materials found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {selectedClass 
              ? "You haven't uploaded any materials for this class yet." 
              : "You haven't uploaded any teaching materials yet."}
          </Typography>
          <Button
            variant="contained"
            startIcon={<CloudUploadIcon />}
            onClick={handleUploadDialogOpen}
          >
            Upload Your First Material
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredMaterials.map((material) => (
            <Grid key={material._id} item xs={12} sm={6} md={4}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card 
                  sx={{ 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: theme.shadows[8]
                    },
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 2
                  }}
                >
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      p: 2, 
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                    }}
                  >
                    <Box sx={{ mr: 1 }}>
                      {getFileIcon(material.type)}
                    </Box>
                    <Typography 
                      variant="subtitle1" 
                      fontWeight="bold" 
                      sx={{ 
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        flexGrow: 1
                      }}
                    >
                      {material.title}
                    </Typography>
                  </Box>
                  
                  <CardContent sx={{ flexGrow: 1, pt: 2 }}>
                    <Box sx={{ mb: 1.5 }}>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ 
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          mb: 2,
                          minHeight: '3.6em'
                        }}
                      >
                        {material.description}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {material.class?.grade 
                          ? `Grade ${material.class.grade} ${material.class.section}` 
                          : 'Unknown Class'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {material.subject?.name || 'Unknown Subject'}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                      <Chip 
                        size="small" 
                        label={materialTypes.find(t => t.id === material.type)?.label || material.type} 
                        icon={getFileIcon(material.type)}
                      />
                      <Chip 
                        size="small" 
                        label={formatFileSize(material.fileSize)} 
                        icon={<FolderIcon />} 
                        variant="outlined"
                      />
                    </Box>
                    
                    <Divider sx={{ my: 1.5 }} />
                    
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" color="text.secondary">
                        <b>{material.downloads}</b> downloads
                      </Typography>
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography variant="caption" color="text.secondary">
                        Uploaded: {formatDate(material.createdAt)}
                      </Typography>
                    </Stack>
                  </CardContent>
                  
                  <CardActions sx={{ bgcolor: 'background.default', px: 2, py: 1 }}>
                    <Button
                      size="small"
                      startIcon={<DownloadIcon />}
                      onClick={() => handleDownload(material._id)}
                    >
                      Download
                    </Button>
                    <Box sx={{ flexGrow: 1 }} />
                    <Tooltip title="Share">
                      <IconButton size="small" color="primary">
                        <ShareIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" color="info">
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleDeleteClick(material._id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </CardActions>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Upload Dialog */}
      <Dialog
        open={openUploadDialog}
        onClose={handleUploadDialogClose}
        maxWidth="md"
        fullWidth
      >
        <form onSubmit={handleFormSubmit}>
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CloudUploadIcon sx={{ mr: 1 }} />
              Upload Teaching Material
            </Box>
          </DialogTitle>
          
          <DialogContent dividers>
            {uploadError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {uploadError}
              </Alert>
            )}
            
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Title"
                  name="title"
                  value={uploadFormData.title}
                  onChange={handleUploadFormChange}
                  disabled={uploadLoading}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={3}
                  label="Description"
                  name="description"
                  value={uploadFormData.description}
                  onChange={handleUploadFormChange}
                  disabled={uploadLoading}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Material Type</InputLabel>
                  <Select
                    value={uploadFormData.type}
                    onChange={handleTypeChange}
                    label="Material Type"
                    disabled={uploadLoading}
                  >
                    {materialTypes.map((type) => (
                      <MenuItem key={type.id} value={type.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ mr: 1 }}>{type.icon}</Box>
                          {type.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Class</InputLabel>
                  <Select
                    name="class"
                    value={uploadFormData.class}
                    onChange={handleClassChange}
                    label="Class"
                    disabled={uploadLoading}
                  >
                    <MenuItem value="">
                      <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select a class</Typography>
                    </MenuItem>
                    {classes.map((classItem) => (
                      <MenuItem key={classItem._id} value={classItem._id}>
                        Grade {classItem.grade} {classItem.section}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required disabled={!uploadFormData.class || uploadLoading}>
                  <InputLabel>Subject</InputLabel>
                  <Select
                    name="subject"
                    value={uploadFormData.subject}
                    onChange={handleSubjectChange}
                    label="Subject"
                  >
                    <MenuItem value="">
                      <Typography variant="body2" sx={{ fontStyle: 'italic' }}>Select a subject</Typography>
                    </MenuItem>
                    {subjects.map((subject) => (
                      <MenuItem key={subject._id} value={subject._id}>
                        {subject.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <TextField
                    type="file"
                    label="Select File"
                    InputLabelProps={{ shrink: true }}
                    onChange={handleFileChange}
                    disabled={uploadLoading}
                  />
                </FormControl>
              </Grid>
              
              {uploadFormData.fileName && (
                <Grid item xs={12}>
                  <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {getFileIcon(uploadFormData.type)}
                      <Typography variant="body2" fontWeight="medium">
                        {uploadFormData.fileName}
                      </Typography>
                      <Box sx={{ flexGrow: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        {formatFileSize(uploadFormData.fileSize)}
                      </Typography>
                    </Stack>
                  </Paper>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          
          <DialogActions>
            <Button
              onClick={handleUploadDialogClose}
              disabled={uploadLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={uploadLoading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={uploadLoading || !uploadFormData.title || !uploadFormData.class || !uploadFormData.subject || !uploadFormData.fileName}
            >
              {uploadLoading ? 'Uploading...' : 'Upload Material'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this material? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setDeleteDialogOpen(false)}
            disabled={deleteLoading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error"
            disabled={deleteLoading}
            startIcon={deleteLoading ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {deleteLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TeacherMaterials; 