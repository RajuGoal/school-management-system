// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Divider,
  LinearProgress,
  Alert,
  Chip,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Book as BookIcon,
  CloudDownload as DownloadIcon,
  MenuBook as MenuBookIcon,
  PictureAsPdf as PdfIcon,
  Videocam as VideoIcon,
  Link as LinkIcon,
  InsertDriveFile as FileIcon,
  Attachment as AttachmentIcon,
  Refresh as RefreshIcon,
  LibraryBooks as LibraryIcon,
  Class as ClassIcon,
  PlayCircleFilled as PlayIcon,
} from '@mui/icons-material';
import PageHeader from '../../components/common/PageHeader';
import api from '../../services/api';
import { format } from 'date-fns';

// Define material types
interface Material {
  id: string;
  title: string;
  description: string;
  type: 'pdf' | 'document' | 'video' | 'link' | 'book';
  subject: string;
  uploadDate: string;
  size?: string;
  downloadUrl: string;
  thumbnailUrl?: string;
  teacher: string;
  isNew: boolean;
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
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const a11yProps = (index: number) => {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
};

const StudentMaterials: React.FC = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    // Fetch materials from the API
    const fetchMaterials = async () => {
      try {
        setLoading(true);
        const response = await api.get('/students/materials');
        
        if (response.success) {
          // Process the materials data to mark new items
          const today = new Date();
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(today.getDate() - 7);
          
          const processedMaterials = (response.data as any[]).map((material: any) => {
            const uploadDate = new Date(material.uploadDate);
            return {
              ...material,
              isNew: uploadDate >= sevenDaysAgo // Mark as new if uploaded within last 7 days
            };
          });
          
          setMaterials(processedMaterials);
        } else {
          setError(response.error || 'Failed to load materials');
        }
      } catch (err: any) {
        console.error('Error fetching materials:', err);
        setError(err.message || 'An error occurred while fetching materials');
      } finally {
        setLoading(false);
      }
    };

    fetchMaterials();
  }, []);

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'MMMM dd, yyyy');
    } catch (error) {
      return 'Invalid date';
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Get unique subjects for filtering
  const subjects = ['all', ...Array.from(new Set(materials.map(material => material.subject)))];

  // Get icon based on material type
  const getMaterialIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <PdfIcon color="error" />;
      case 'document':
        return <FileIcon color="primary" />;
      case 'video':
        return <VideoIcon color="secondary" />;
      case 'link':
        return <LinkIcon color="primary" />;
      case 'book':
        return <MenuBookIcon color="success" />;
      default:
        return <AttachmentIcon />;
    }
  };
  
  // Handle downloading a material
  const handleDownload = async (material: Material) => {
    try {
      // In a real app, this would make an API call to get a download link
      const response = await api.get(`/students/materials/download/${material.id}`);
      
      if (response.success) {
        // Create a temporary link to trigger download
        const link = document.createElement('a');
        link.href = (response.data as { downloadUrl?: string }).downloadUrl || material.downloadUrl;
        link.setAttribute('download', material.title);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        setError(response.error || 'Failed to download material');
      }
    } catch (err: any) {
      console.error('Error downloading material:', err);
      setError(err.message || 'An error occurred while downloading the material');
    }
  };

  // Handle opening an external link or video
  const handleOpenMaterial = (material: Material) => {
    if (material.type === 'link') {
      // Open external link in new tab
      window.open(material.downloadUrl, '_blank', 'noopener,noreferrer');
    } else if (material.type === 'video') {
      // In a real app, you might redirect to a video player page
      // For now, we'll just open the video URL
      window.open(material.downloadUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Filter materials based on search term and filters
  const filteredMaterials = materials.filter(material => {
    const matchesSearch = 
      material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.teacher.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSubject = 
      subjectFilter === 'all' || 
      material.subject === subjectFilter;
    
    const matchesType = 
      typeFilter === 'all' || 
      material.type === typeFilter;
    
    return matchesSearch && matchesSubject && matchesType;
  });

  // Group materials by subject
  const materialsBySubject = subjects
    .filter(subject => subject !== 'all')
    .map(subject => ({
      subject,
      materials: materials.filter(material => material.subject === subject),
    }));

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
          Loading learning materials...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Learning Materials"
        subtitle="Access your study resources and course materials"
      />

      {error ? (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      ) : (
        <Box>
          {/* Materials Summary */}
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
                      Total Materials
                    </Typography>
                    <LibraryIcon color="primary" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="primary">
                    {materials.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Across {subjects.length - 1} subjects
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
                      New Materials
                    </Typography>
                    <BookIcon color="success" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="success.main">
                    {materials.filter(material => material.isNew).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Added in the last 7 days
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6} lg={3}>
              <Card 
                elevation={2} 
                sx={{ 
                  borderRadius: 2,
                  borderLeft: `4px solid ${theme.palette.secondary.main}`,
                  height: '100%'
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Documents
                    </Typography>
                    <FileIcon color="secondary" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="secondary.main">
                    {materials.filter(material => material.type === 'pdf' || material.type === 'document').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    PDF and document files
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
                      Videos
                    </Typography>
                    <VideoIcon color="error" />
                  </Box>
                  <Typography variant="h3" fontWeight="bold" color="error.main">
                    {materials.filter(material => material.type === 'video').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Video lectures and tutorials
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Materials Content */}
          <Card elevation={2} sx={{ borderRadius: 2 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
              <Tabs 
                value={tabValue} 
                onChange={handleTabChange} 
                aria-label="materials tabs"
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab 
                  label="All Materials" 
                  icon={<LibraryIcon />} 
                  iconPosition="start" 
                  {...a11yProps(0)} 
                />
                <Tab 
                  label="By Subject" 
                  icon={<ClassIcon />} 
                  iconPosition="start" 
                  {...a11yProps(1)} 
                />
                <Tab 
                  label="Recent Uploads" 
                  icon={<AttachmentIcon />} 
                  iconPosition="start" 
                  {...a11yProps(2)} 
                />
              </Tabs>
            </Box>

            {/* Search and Filters */}
            <Box sx={{ p: 2, display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <TextField
                placeholder="Search materials..."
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
              
              <TextField
                select
                label="Subject"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                variant="outlined"
                size="small"
                sx={{ minWidth: 150 }}
                SelectProps={{
                  native: true,
                }}
              >
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject === 'all' ? 'All Subjects' : subject}
                  </option>
                ))}
              </TextField>
              
              <TextField
                select
                label="Type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                variant="outlined"
                size="small"
                sx={{ minWidth: 150 }}
                SelectProps={{
                  native: true,
                }}
              >
                <option value="all">All Types</option>
                <option value="pdf">PDF</option>
                <option value="document">Document</option>
                <option value="video">Video</option>
                <option value="link">Link</option>
                <option value="book">E-Book</option>
              </TextField>
              
              <IconButton 
                color="primary" 
                onClick={() => {
                  setSearchTerm('');
                  setSubjectFilter('all');
                  setTypeFilter('all');
                }}
                sx={{ height: 40, width: 40 }}
              >
                <RefreshIcon />
              </IconButton>
            </Box>

            {/* All Materials Tab */}
            <TabPanel value={tabValue} index={0}>
              {filteredMaterials.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No materials found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Try changing your search or filter criteria
                  </Typography>
                </Box>
              ) : (
                <List>
                  {filteredMaterials.map((material) => (
                    <ListItem
                      key={material.id}
                      divider
                      sx={{
                        py: 2,
                        px: 3,
                        '&:hover': {
                          backgroundColor: theme.palette.action.hover,
                        },
                      }}
                    >
                      <ListItemIcon>
                        {getMaterialIcon(material.type)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {material.title}
                            </Typography>
                            {material.isNew && (
                              <Chip
                                label="New"
                                size="small"
                                color="primary"
                                sx={{ height: 20, fontSize: '0.7rem' }}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {material.description}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                              <Chip
                                label={material.subject}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.7rem',
                                  backgroundColor: theme.palette.primary.main + '20',
                                  color: theme.palette.primary.main,
                                }}
                              />
                              <Chip
                                label={`Uploaded: ${formatDate(material.uploadDate)}`}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.7rem',
                                }}
                              />
                              <Chip
                                label={`By: ${material.teacher}`}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.7rem',
                                }}
                              />
                              {material.size && (
                                <Chip
                                  label={material.size}
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontSize: '0.7rem',
                                  }}
                                />
                              )}
                            </Box>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        {material.type === 'video' ? (
                          <Button
                            variant="outlined"
                            startIcon={<PlayIcon />}
                            color="secondary"
                            sx={{ mr: 1 }}
                            onClick={() => handleOpenMaterial(material)}
                          >
                            Play
                          </Button>
                        ) : null}
                        <Button
                          variant="contained"
                          startIcon={material.type === 'link' ? <LinkIcon /> : <DownloadIcon />}
                          color="primary"
                          onClick={() => material.type === 'link' ? handleOpenMaterial(material) : handleDownload(material)}
                        >
                          {material.type === 'link' ? 'Open' : 'Download'}
                        </Button>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </TabPanel>

            {/* By Subject Tab */}
            <TabPanel value={tabValue} index={1}>
              <Grid container spacing={3}>
                {materialsBySubject.map((subjectGroup) => (
                  <Grid item xs={12} key={subjectGroup.subject}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <ClassIcon color="primary" />
                      {subjectGroup.subject}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Grid container spacing={2}>
                      {subjectGroup.materials.map((material) => (
                        <Grid item xs={12} sm={6} md={4} key={material.id}>
                          <Card
                            elevation={1}
                            sx={{
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                              position: 'relative',
                              overflow: 'visible',
                            }}
                          >
                            {material.isNew && (
                              <Chip
                                label="New"
                                color="primary"
                                size="small"
                                sx={{
                                  position: 'absolute',
                                  top: -10,
                                  right: -10,
                                  zIndex: 1,
                                }}
                              />
                            )}
                            <CardContent sx={{ flexGrow: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <Avatar
                                  sx={{
                                    bgcolor: 
                                      material.type === 'pdf' ? theme.palette.error.main :
                                      material.type === 'document' ? theme.palette.primary.main :
                                      material.type === 'video' ? theme.palette.secondary.main :
                                      material.type === 'link' ? theme.palette.info.main :
                                      theme.palette.success.main,
                                  }}
                                >
                                  {getMaterialIcon(material.type)}
                                </Avatar>
                                <Typography variant="subtitle1" fontWeight="medium">
                                  {material.title}
                                </Typography>
                              </Box>
                              
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                {material.description}
                              </Typography>
                              
                              <Typography variant="caption" color="text.secondary" display="block">
                                Uploaded by: {material.teacher}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Date: {formatDate(material.uploadDate)}
                              </Typography>
                              {material.size && (
                                <Typography variant="caption" color="text.secondary" display="block">
                                  Size: {material.size}
                                </Typography>
                              )}
                            </CardContent>
                            <CardActions sx={{ p: 2, pt: 0 }}>
                              {material.type === 'video' ? (
                                <Button
                                  variant="outlined"
                                  startIcon={<PlayIcon />}
                                  size="small"
                                  sx={{ mr: 1 }}
                                  onClick={() => handleOpenMaterial(material)}
                                >
                                  Play
                                </Button>
                              ) : null}
                              <Button
                                variant="contained"
                                startIcon={material.type === 'link' ? <LinkIcon /> : <DownloadIcon />}
                                size="small"
                                fullWidth
                                onClick={() => material.type === 'link' ? handleOpenMaterial(material) : handleDownload(material)}
                              >
                                {material.type === 'link' ? 'Open' : 'Download'}
                              </Button>
                            </CardActions>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>
                ))}
              </Grid>
            </TabPanel>

            {/* Recent Uploads Tab */}
            <TabPanel value={tabValue} index={2}>
              <Box>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AttachmentIcon color="primary" />
                  Recently Uploaded Materials
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Grid container spacing={2}>
                  {materials
                    .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
                    .slice(0, 6)
                    .map((material) => (
                      <Grid item xs={12} sm={6} md={4} key={material.id}>
                        <Card
                          elevation={1}
                          sx={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'relative',
                          }}
                        >
                          {material.isNew && (
                            <Chip
                              label="New"
                              color="primary"
                              size="small"
                              sx={{
                                position: 'absolute',
                                top: -10,
                                right: -10,
                                zIndex: 1,
                              }}
                            />
                          )}
                          <CardContent sx={{ flexGrow: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                              <Typography variant="subtitle1" fontWeight="medium">
                                {material.title}
                              </Typography>
                              {getMaterialIcon(material.type)}
                            </Box>
                            
                            <Chip
                              label={material.subject}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: '0.7rem',
                                mb: 1,
                                backgroundColor: theme.palette.primary.main + '20',
                                color: theme.palette.primary.main,
                              }}
                            />
                            
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                              {material.description}
                            </Typography>
                            
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="caption" color="text.secondary">
                                {formatDate(material.uploadDate)}
                              </Typography>
                              {material.size && (
                                <Typography variant="caption" color="text.secondary">
                                  {material.size}
                                </Typography>
                              )}
                            </Box>
                          </CardContent>
                          <CardActions sx={{ p: 2, pt: 0 }}>
                            {material.type === 'video' ? (
                              <Button
                                variant="outlined"
                                startIcon={<PlayIcon />}
                                size="small"
                                sx={{ mr: 'auto' }}
                                onClick={() => handleOpenMaterial(material)}
                              >
                                Play
                              </Button>
                            ) : null}
                            <Button
                              variant="contained"
                              startIcon={material.type === 'link' ? <LinkIcon /> : <DownloadIcon />}
                              size="small"
                              sx={{ ml: 'auto' }}
                              onClick={() => material.type === 'link' ? handleOpenMaterial(material) : handleDownload(material)}
                            >
                              {material.type === 'link' ? 'Open' : 'Download'}
                            </Button>
                          </CardActions>
                        </Card>
                      </Grid>
                    ))}
                </Grid>
              </Box>
            </TabPanel>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default StudentMaterials; 