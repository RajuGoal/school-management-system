import React, { useState, useEffect } from 'react';
import { Box, CssBaseline, Toolbar, createTheme, ThemeProvider, useMediaQuery } from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import StudentSidebar from './StudentSidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';

const drawerWidth = 280;

const StudentLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    // Load theme preference from localStorage
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark';
  });
  
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width:900px)');
  
  useEffect(() => {
    // Redirect if not authenticated or not student
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user?.role !== 'student') {
      navigate('/unauthorized');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    // Close drawer when route changes on mobile
    if (isMobile && mobileOpen) {
      setMobileOpen(false);
    }
  }, [location.pathname, isMobile]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    // Save theme preference to localStorage
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  // Create custom theme with dark/light mode
  const customTheme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#1976d2',
      },
      secondary: {
        main: '#f50057',
      },
      background: {
        default: darkMode ? '#121212' : '#f8f9fa',
        paper: darkMode ? '#1e1e1e' : '#ffffff',
      },
    },
    typography: {
      fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
      h6: {
        fontWeight: 600,
      },
      subtitle1: {
        fontWeight: 500,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: darkMode ? '#1e1e1e' : '#ffffff',
            boxShadow: darkMode 
              ? '0 2px 10px rgba(0, 0, 0, 0.5)' 
              : '0 2px 10px rgba(0, 0, 0, 0.05)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: darkMode ? '#1e1e1e' : '#ffffff',
            border: 'none',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: darkMode 
              ? '0 4px 20px rgba(0, 0, 0, 0.4)' 
              : '0 2px 15px rgba(0, 0, 0, 0.04)',
          },
        },
      },
    },
  });

  if (!isAuthenticated || user?.role !== 'student') {
    return null; // Will redirect via useEffect
  }

  return (
    <ThemeProvider theme={customTheme}>
      <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <CssBaseline />
        
        <Header 
          drawerWidth={drawerWidth} 
          handleDrawerToggle={handleDrawerToggle} 
          toggleTheme={toggleTheme}
          darkMode={darkMode}
        />
        
        <StudentSidebar 
          drawerWidth={drawerWidth} 
          mobileOpen={mobileOpen} 
          handleDrawerToggle={handleDrawerToggle} 
        />
        
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: { sm: `calc(100% - ${drawerWidth}px)` },
            height: '100vh',
            overflow: 'auto',
            backgroundColor: darkMode ? '#121212' : '#f8f9fa',
            transition: 'all 0.3s ease-in-out',
          }}
        >
          <Toolbar />
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              style={{ 
                padding: isMobile ? '16px' : '24px',
                minHeight: 'calc(100vh - 64px)',
              }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default StudentLayout; 