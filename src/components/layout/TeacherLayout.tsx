import React, { useState, useEffect } from 'react';
import { Box, CssBaseline, Toolbar, createTheme, ThemeProvider } from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import TeacherSidebar from '../../components/layout/TeacherSidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';

const drawerWidth = 260;

const TeacherLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  
  const { isAuthenticated, isTeacher } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect if not authenticated or not teacher
    if (!isAuthenticated) {
      navigate('/login');
    } else if (!isTeacher) {
      navigate('/unauthorized');
    }
  }, [isAuthenticated, isTeacher, navigate]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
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
    },
    typography: {
      fontFamily: 'Poppins, Arial, sans-serif',
    },
    components: {
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: darkMode ? '#1e1e1e' : '#ffffff',
          },
        },
      },
    },
  });

  if (!isAuthenticated || !isTeacher) {
    return null; // Will redirect via useEffect
  }

  return (
    <ThemeProvider theme={customTheme}>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        
        <Header 
          drawerWidth={drawerWidth} 
          handleDrawerToggle={handleDrawerToggle} 
          toggleTheme={toggleTheme}
          darkMode={darkMode}
        />
        
        <TeacherSidebar 
          drawerWidth={drawerWidth} 
          mobileOpen={mobileOpen} 
          handleDrawerToggle={handleDrawerToggle} 
        />
        
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: { md: `calc(100% - ${drawerWidth}px)` },
            height: '100vh',
            overflow: 'auto',
            backgroundColor: darkMode ? '#121212' : '#f5f5f5',
          }}
        >
          <Toolbar />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            style={{ 
              padding: '24px',
              minHeight: 'calc(100vh - 64px)'
            }}
          >
            <Outlet />
          </motion.div>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default TeacherLayout; 