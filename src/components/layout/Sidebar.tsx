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
  Face as FaceIcon,
  Settings as SettingsIcon,
  MenuBook as MenuBookIcon,
  AssignmentTurnedIn as AssignmentIcon,
  CalendarMonth as CalendarIcon,
  AttachMoney as FinanceIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  drawerWidth: number;
  mobileOpen: boolean;
  handleDrawerToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  drawerWidth,
  mobileOpen,
  handleDrawerToggle,
}) => {
  const theme = useTheme();
  const location = useLocation();
  const { user, isAdmin } = useAuth();

  const adminMenuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
    { text: 'Teachers', icon: <PeopleIcon />, path: '/admin/teachers' },
    { text: 'Students', icon: <FaceIcon />, path: '/admin/students' },
    { text: 'Classes', icon: <SchoolIcon />, path: '/admin/classes' },
    { text: 'Attendance', icon: <EventNoteIcon />, path: '/admin/attendance' },
    { text: 'Subjects', icon: <MenuBookIcon />, path: '/admin/subjects' },
    { text: 'Calendar', icon: <CalendarIcon />, path: '/admin/calendar' },
    { text: 'Finance', icon: <FinanceIcon />, path: '/admin/finance' },
    { text: 'Reports', icon: <AssignmentIcon />, path: '/admin/reports' },
    { text: 'Settings', icon: <SettingsIcon />, path: '/admin/settings' },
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
          {user?.name?.charAt(0) || 'U'}
        </Avatar>
        <Typography variant="h6">{user?.name || 'User'}</Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Role'}
        </Typography>
      </Box>
      <Divider />
      <List sx={{ pt: 1 }}>
        {adminMenuItems.map((item) => {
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

export default Sidebar; 