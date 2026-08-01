import React, { useState } from 'react';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
  useTheme,
  Divider,
  alpha,
  Button,
  ListItemIcon,
  Chip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
  Person as ProfileIcon,
  Help as HelpIcon,
  QuestionAnswer as SupportIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

interface HeaderProps {
  drawerWidth: number;
  handleDrawerToggle: () => void;
  toggleTheme?: () => void;
  darkMode?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  drawerWidth,
  handleDrawerToggle,
  toggleTheme,
  darkMode,
}) => {
  const theme = useTheme();
  const { user, logout } = useAuth();
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationsAnchorEl, setNotificationsAnchorEl] = useState<null | HTMLElement>(null);
  
  const isMenuOpen = Boolean(anchorEl);
  const isNotificationsMenuOpen = Boolean(notificationsAnchorEl);
  
  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleNotificationsMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationsAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const handleNotificationsMenuClose = () => {
    setNotificationsAnchorEl(null);
  };
  
  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  const notifications = [
    { id: 1, content: 'New assignment due tomorrow', time: '5 min ago', type: 'assignment' },
    { id: 2, content: 'Your recent assignment was graded', time: '1 hour ago', type: 'grade' },
    { id: 3, content: 'New study materials available', time: '3 hours ago', type: 'material' },
    { id: 4, content: 'Upcoming quiz for Mathematics', time: '1 day ago', type: 'exam' },
  ];

  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'assignment':
        return <Badge color="primary" variant="dot"><ProfileIcon fontSize="small" color="action" /></Badge>;
      case 'grade':
        return <Badge color="success" variant="dot"><ProfileIcon fontSize="small" color="action" /></Badge>;
      case 'material':
        return <Badge color="info" variant="dot"><ProfileIcon fontSize="small" color="action" /></Badge>;
      case 'exam':
        return <Badge color="error" variant="dot"><ProfileIcon fontSize="small" color="action" /></Badge>;
      default:
        return <Badge color="default" variant="dot"><ProfileIcon fontSize="small" color="action" /></Badge>;
    }
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { sm: `calc(100% - ${drawerWidth}px)` },
        ml: { sm: `${drawerWidth}px` },
        backgroundColor: alpha(theme.palette.background.paper, darkMode ? 0.8 : 0.9),
        color: theme.palette.text.primary,
        backdropFilter: 'blur(8px)',
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 64 } }}>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={handleDrawerToggle}
          sx={{ mr: 2, display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>
        
        <Box sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1, alignItems: 'center' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Typography 
              variant="h6" 
              component="div" 
              fontWeight="bold"
              sx={{ 
                display: 'flex', 
                alignItems: 'center',
                background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              School Management System
            </Typography>
          </motion.div>
        </Box>

        <Box sx={{ display: { xs: 'flex', md: 'none' }, flexGrow: 1, justifyContent: 'center' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Typography 
              variant="subtitle1" 
              component="div"
              fontWeight="600"
            >
              SMS
            </Typography>
          </motion.div>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Search">
            <IconButton 
              color="inherit" 
              sx={{ 
                mr: 1,
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                }
              }}
            >
              <SearchIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Support">
            <IconButton 
              color="inherit" 
              sx={{ 
                mr: 1,
                display: { xs: 'none', md: 'flex' },
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                }
              }}
            >
              <SupportIcon />
            </IconButton>
          </Tooltip>
          
          {toggleTheme && (
            <Tooltip title={darkMode ? 'Light Mode' : 'Dark Mode'}>
              <IconButton 
                color="inherit" 
                onClick={toggleTheme} 
                sx={{ 
                  mr: 1,
                  transition: 'all 0.3s',
                  transform: darkMode ? 'rotate(180deg)' : 'rotate(0deg)',
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  }
                }}
              >
                {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>
          )}
          
          <Tooltip title="Notifications">
            <IconButton
              color="inherit"
              onClick={handleNotificationsMenuOpen}
              sx={{ 
                mr: 1,
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                }
              }}
            >
              <Badge badgeContent={notifications.length} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          
          <Tooltip title={user?.name || 'Account'}>
            <IconButton
              edge="end"
              onClick={handleProfileMenuOpen}
              sx={{ 
                ml: 0.5,
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                }
              }}
            >
              {user?.name ? (
                <Avatar 
                  src={user?.profileImage}
                  alt={user.name} 
                  sx={{ 
                    width: 36, 
                    height: 36, 
                    bgcolor: theme.palette.primary.main,
                    fontSize: '1rem',
                    boxShadow: theme.shadows[3],
                    border: `2px solid ${alpha(theme.palette.background.paper, 0.8)}`,
                  }}
                >
                  {user.name.charAt(0)}
                </Avatar>
              ) : (
                <AccountCircle />
              )}
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
      
      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={isMenuOpen}
        onClose={handleMenuClose}
        PaperProps={{
          elevation: 3,
          sx: {
            mt: 1.5,
            minWidth: 220,
            borderRadius: 2,
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))',
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: theme.palette.background.paper,
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle1" fontWeight="medium">
            {user?.name || 'User'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.email || 'user@example.com'}
          </Typography>
        </Box>
        
        <Divider />
        
        <MenuItem 
          component={Link} 
          to="/student/profile" 
          onClick={handleMenuClose}
          sx={{ py: 1.5 }}
        >
          <ListItemIcon>
            <ProfileIcon fontSize="small" color="primary" />
          </ListItemIcon>
          My Profile
        </MenuItem>
        
        <MenuItem onClick={handleMenuClose} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" color="primary" />
          </ListItemIcon>
          Settings
        </MenuItem>
        
        <MenuItem onClick={handleMenuClose} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <HelpIcon fontSize="small" color="primary" />
          </ListItemIcon>
          Help Center
        </MenuItem>
        
        <Divider />
        
        <MenuItem onClick={handleLogout} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          <Typography color="error">Logout</Typography>
        </MenuItem>
      </Menu>
      
      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationsAnchorEl}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={isNotificationsMenuOpen}
        onClose={handleNotificationsMenuClose}
        PaperProps={{
          elevation: 3,
          sx: {
            mt: 1.5,
            minWidth: 320,
            maxWidth: 320,
            borderRadius: 2,
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))',
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: theme.palette.background.paper,
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold">
            Notifications
          </Typography>
          <Chip 
            label={`${notifications.length} new`} 
            size="small" 
            color="primary" 
            sx={{ height: 24 }}
          />
        </Box>
        
        <Divider />
        
        <Box sx={{ maxHeight: 320, overflow: 'auto' }}>
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <MenuItem 
                key={notification.id} 
                onClick={handleNotificationsMenuClose}
                sx={{ 
                  py: 1.5, 
                  px: 2,
                  borderLeft: `4px solid ${
                    notification.type === 'assignment' ? theme.palette.primary.main :
                    notification.type === 'grade' ? theme.palette.success.main :
                    notification.type === 'material' ? theme.palette.info.main :
                    theme.palette.error.main
                  }`,
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  }
                }}
              >
                <Box sx={{ display: 'flex', width: '100%' }}>
                  <Box sx={{ mr: 1.5, mt: 0.5 }}>
                    {getNotificationIcon(notification.type)}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight="medium">
                      {notification.content}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {notification.time}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            ))
          ) : (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No new notifications
              </Typography>
            </Box>
          )}
        </Box>
        
        <Divider />
        
        <Box sx={{ p: 1.5, textAlign: 'center' }}>
          <Button 
            size="small" 
            fullWidth 
            onClick={handleNotificationsMenuClose}
            sx={{ borderRadius: 20 }}
          >
            View All Notifications
          </Button>
        </Box>
      </Menu>
    </AppBar>
  );
};

export default Header; 