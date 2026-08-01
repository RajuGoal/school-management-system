import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  EventNote as EventNoteIcon,
  MenuBook as MenuBookIcon,
  AssignmentTurnedIn as AssignmentIcon,
  Grading as GradingIcon,
  Message as MessageIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

interface TeacherSidebarProps {
  drawerWidth: number;
  mobileOpen: boolean;
  handleDrawerToggle: () => void;
}

const TeacherSidebar: React.FC<TeacherSidebarProps> = ({
  drawerWidth,
  mobileOpen,
  handleDrawerToggle,
}) => {
  const theme = useTheme();
  const location = useLocation();
  const { user } = useAuth();

  const teacherMenuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/teacher/dashboard' },
    { text: 'My Classes', icon: <SchoolIcon />, path: '/teacher/classes' },
    { text: 'Students', icon: <PeopleIcon />, path: '/teacher/students' },
    { text: 'Attendance', icon: <EventNoteIcon />, path: '/teacher/attendance' },
    { text: 'Assignments', icon: <AssignmentIcon />, path: '/teacher/assignments' },
    { text: 'Grades', icon: <GradingIcon />, path: '/teacher/grades' },
    { text: 'Teaching Materials', icon: <MenuBookIcon />, path: '/teacher/materials' },
    { text: 'Messages', icon: <MessageIcon />, path: '/teacher/messages' },
  ];

  const drawer = (
    <Box>
      <Box
        sx={{
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
        }}
      >
        <Avatar
          sx={{
            width: 80,
            height: 80,
            mb: 2,
            border: `3px solid ${theme.palette.background.paper}`,
          }}
        >
          {user?.name?.charAt(0) || 'T'}
        </Avatar>
        <Typography variant="h6">{user?.name || 'Teacher'}</Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Teacher'}
        </Typography>
      </Box>
      <Divider />
      <List sx={{ pt: 1 }}>
        {teacherMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <motion.div
              key={item.text}
              whileHover={{ x: 5 }}
              transition={{ duration: 0.2 }}
            >
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  selected={isActive}
                  sx={{
                    borderLeft: isActive ? `4px solid ${theme.palette.primary.main}` : 'none',
                    backgroundColor: isActive ? `${theme.palette.primary.main}10` : 'transparent',
                    '&:hover': {
                      backgroundColor: isActive 
                        ? `${theme.palette.primary.main}15` 
                        : `${theme.palette.action.hover}`,
                    },
                  }}
                >
                  <ListItemIcon 
                    sx={{ 
                      color: isActive ? theme.palette.primary.main : 'inherit'
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.text} 
                    primaryTypographyProps={{
                      fontWeight: isActive ? 'bold' : 'regular'
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </motion.div>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            boxShadow: theme.shadows[8]
          },
        }}
      >
        {drawer}
      </Drawer>
      
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            borderRight: `1px solid ${theme.palette.divider}`,
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default TeacherSidebar; 