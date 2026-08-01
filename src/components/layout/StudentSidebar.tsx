import React from 'react';
import {
  Box,
  Drawer,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
  Avatar,
  Toolbar,
  IconButton,
  useMediaQuery,
  Badge,
  Tooltip,
  alpha,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  School as SchoolIcon,
  Assignment as AssignmentIcon,
  Book as BookIcon,
  Grade as GradeIcon,
  CalendarToday as CalendarIcon,
  Forum as ForumIcon,
  Person as PersonIcon,
  ChevronLeft as ChevronLeftIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface StudentSidebarProps {
  drawerWidth: number;
  mobileOpen: boolean;
  handleDrawerToggle: () => void;
}

const StudentSidebar: React.FC<StudentSidebarProps> = ({
  drawerWidth,
  mobileOpen,
  handleDrawerToggle,
}) => {
  const theme = useTheme();
  const location = useLocation();
  const { user } = useAuth();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const navItems = [
    { name: 'Dashboard', icon: <DashboardIcon />, path: '/student/dashboard' },
    { name: 'Classes', icon: <SchoolIcon />, path: '/student/classes' },
    { name: 'Assignments', icon: <AssignmentIcon />, path: '/student/assignments', badge: 3 },
    { name: 'Materials', icon: <BookIcon />, path: '/student/materials', badge: 2 },
    { name: 'Grades', icon: <GradeIcon />, path: '/student/grades' },
    { name: 'Attendance', icon: <CalendarIcon />, path: '/student/attendance' },
    { name: 'Messages', icon: <ForumIcon />, path: '/student/messages', badge: 5 },
    { name: 'Profile', icon: <PersonIcon />, path: '/student/profile' },
  ];

  const isPathActive = (path: string) => {
    // Check if it's exact match or if location is a sub-path
    return location.pathname === path || 
           (path !== '/student/dashboard' && location.pathname.startsWith(path));
  };

  const drawerContent = (
    <>
      <Toolbar sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        px: 3 
      }}>
        <Typography 
          variant="h6" 
          noWrap 
          component="div" 
          fontWeight="bold"
          sx={{ 
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: { xs: '1.1rem', sm: '1.25rem' }
          }}
        >
          Student Portal
        </Typography>
        {isTablet && (
          <IconButton onClick={handleDrawerToggle} size="small">
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Toolbar>
      
      <Box sx={{ 
        px: 3, 
        pb: 2, 
        pt: 1, 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center'
      }}>
        <Box sx={{ position: 'relative', mb: 1 }}>
          <Avatar 
            src={user?.profileImage || undefined} 
            alt={user?.name || 'Student'}
            sx={{ 
              width: 80, 
              height: 80,
              boxShadow: theme.shadows[4],
              border: `2px solid ${alpha(theme.palette.primary.main, 0.5)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'scale(1.05)',
                boxShadow: theme.shadows[8],
                border: `2px solid ${theme.palette.primary.main}`,
              }
            }}
          />
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            variant="dot"
            color="success"
            sx={{ 
              position: 'absolute',
              bottom: 5,
              right: 5,
              '& .MuiBadge-badge': {
                width: 10,
                height: 10,
                borderRadius: '50%',
                border: `2px solid ${theme.palette.background.paper}`,
              }
            }}
          />
        </Box>
        
        <Typography variant="subtitle1" fontWeight="medium">
          {user?.name || 'Student Name'}
        </Typography>
        <Typography variant="body2" color="text.secondary" noWrap>
          {user?.email || 'student@example.com'}
        </Typography>
        
        <Tooltip title="Student ID">
          <Box 
            sx={{ 
              mt: 1,
              px: 2,
              py: 0.5,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              borderRadius: '100px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant="caption" color="primary" fontWeight="medium">
              ID: {user?._id || 'S12345'}
            </Typography>
          </Box>
        </Tooltip>
      </Box>
      
      <Divider 
        sx={{ 
          mx: 3, 
          my: 2,
          opacity: 0.7,
        }} 
      />
      
      <List sx={{ px: 2 }}>
        {navItems.map((item) => {
          const isActive = isPathActive(item.path);
          
          return (
            <ListItem key={item.name} disablePadding sx={{ display: 'block', mb: 0.8 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  py: 1.2,
                  px: 2,
                  transition: 'all 0.2s ease',
                  '&.Mui-selected': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.15),
                    color: theme.palette.primary.main,
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.25),
                    },
                    '& .MuiListItemIcon-root': {
                      color: theme.palette.primary.main,
                    },
                  },
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: 2,
                    color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography 
                      variant="body2" 
                      fontWeight={isActive ? 600 : 400}
                      sx={{ 
                        transition: 'font-weight 0.2s ease',
                        color: isActive ? theme.palette.primary.main : 'inherit',
                      }}
                    >
                      {item.name}
                    </Typography>
                  } 
                />
                {item.badge && (
                  <Badge
                    badgeContent={item.badge}
                    color="error"
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.6rem',
                        height: 18,
                        minWidth: 18,
                      }
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      
      <Box 
        sx={{ 
          mt: 'auto', 
          mb: 2, 
          mx: 3, 
          p: 2, 
          borderRadius: 2,
          background: alpha(theme.palette.primary.main, 0.08),
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        }}
      >
        <NotificationsIcon 
          color="primary" 
          fontSize="small" 
        />
        <Box>
          <Typography variant="body2" fontWeight={500}>
            New Materials Available
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Check the latest uploads
          </Typography>
        </Box>
      </Box>
    </>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            boxShadow: theme.shadows[5],
          },
        }}
      >
        {drawerContent}
      </Drawer>
      
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            borderRight: `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
            transition: 'all 0.3s ease',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default StudentSidebar; 