// @ts-ignore
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  CssBaseline, 
  Toolbar, 
  createTheme, 
  ThemeProvider,
  useMediaQuery,
  Container,
  alpha,
  Typography,
  Button
} from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';
import { ArrowDownward as ArrowDownwardIcon } from '@mui/icons-material';

const drawerWidth = {
  xs: 0,    // Mobile (closed by default)
  sm: 240,  // Tablet
  md: 260,  // Desktop
  lg: 280   // Large screens
};

const AdminLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width:600px)');
  const isTablet = useMediaQuery('(max-width:900px)');
  const isLargeScreen = useMediaQuery('(min-width:1200px)');
  
  // Check if current page is a full cover page
  const isFullCoverPage = location.pathname.includes('/admin/reports') || 
                        location.pathname.includes('/admin/report') ||
                        location.pathname.includes('/admin/settings') ||
                        location.pathname.includes('/admin/setting') ||
                        location.pathname.includes('/admin/classes') ||
                        location.pathname.includes('/admin/students') ||
                        location.pathname.includes('/admin/teachers') ||
                        location.pathname === '/admin';
                        
  // Check specifically for admin dashboard
  const isAdminDashboard = location.pathname === '/admin' || location.pathname === '/admin/dashboard';
  
  useEffect(() => {
    // Redirect if not authenticated or not admin
    if (!isAuthenticated) {
      navigate('/login');
    } else if (!isAdmin) {
      navigate('/unauthorized');
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const scrollToContent = () => {
    document.getElementById('admin-content')?.scrollIntoView({ behavior: 'smooth' });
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
        default: darkMode ? '#121212' : '#f5f5f5',
        paper: darkMode ? '#1e1e1e' : '#ffffff',
      }
    },
    typography: {
      fontFamily: 'Poppins, Arial, sans-serif',
      h1: {
        fontSize: '2.5rem',
        fontWeight: 700,
        '@media (max-width:600px)': {
          fontSize: '2rem',
        },
      },
      h2: {
        fontSize: '2rem',
        fontWeight: 600,
        '@media (max-width:600px)': {
          fontSize: '1.75rem',
        },
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 600,
        '@media (max-width:600px)': {
          fontSize: '1.5rem',
        },
      },
      h4: {
        fontSize: '1.5rem',
        fontWeight: 500,
        '@media (max-width:600px)': {
          fontSize: '1.25rem',
        },
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 500,
        '@media (max-width:600px)': {
          fontSize: '1.1rem',
        },
      },
      h6: {
        fontSize: '1.1rem',
        fontWeight: 500,
        '@media (max-width:600px)': {
          fontSize: '1rem',
        },
      },
      body1: {
        fontSize: '1rem',
        '@media (max-width:600px)': {
          fontSize: '0.9rem',
        },
      },
      body2: {
        fontSize: '0.875rem',
        '@media (max-width:600px)': {
          fontSize: '0.8rem',
        },
      },
    },
    components: {
      MuiContainer: {
        styleOverrides: {
          root: {
            [isMobile ? '&': '']: {
              paddingLeft: isMobile ? '12px' : '24px',
              paddingRight: isMobile ? '12px' : '24px',
            }
          }
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: darkMode ? '#1e1e1e' : '#ffffff',
            boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: darkMode ? '#1a1a1a' : '#ffffff',
            border: 'none',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: '12px',
            boxShadow: darkMode 
              ? '0 4px 12px rgba(0,0,0,0.2)' 
              : '0 4px 12px rgba(0,0,0,0.05)',
            transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
            overflow: 'hidden',
            height: '100%',
          }
        }
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            padding: isMobile ? '16px' : '24px',
            '&:last-child': {
              paddingBottom: isMobile ? '16px' : '24px',
            },
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: '8px',
            fontWeight: 500,
            padding: isMobile ? '6px 16px' : '8px 20px',
            lineHeight: 1.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 5px 10px rgba(0,0,0,0.1)',
            },
          },
          sizeSmall: {
            padding: isMobile ? '4px 10px' : '4px 12px',
            fontSize: isMobile ? '0.75rem' : '0.8125rem',
          },
          sizeMedium: {
            padding: isMobile ? '6px 14px' : '8px 20px',
            fontSize: isMobile ? '0.8125rem' : '0.875rem',
          },
          sizeLarge: {
            padding: isMobile ? '8px 18px' : '10px 24px',
            fontSize: isMobile ? '0.875rem' : '1rem',
          }
        }
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: isMobile ? '8px 12px' : '16px',
            whiteSpace: isMobile ? 'nowrap' : 'inherit',
          },
          head: {
            fontWeight: 600,
            backgroundColor: darkMode 
              ? alpha('#000000', 0.4)
              : alpha('#f5f5f5', 0.8),
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            height: 'auto',
            padding: '4px 0',
          },
          label: {
            padding: '0 10px',
          }
        }
      },
    },
    shape: {
      borderRadius: 8
    },
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 900,
        lg: 1200,
        xl: 1536,
      },
    },
  });

  if (!isAuthenticated || !isAdmin) {
    return null; // Will redirect via useEffect
  }

  return (
    <ThemeProvider theme={customTheme}>
      <Box sx={{ display: 'flex', overflow: 'hidden', width: '100%' }}>
        <CssBaseline />
        
        <Header 
          drawerWidth={typeof drawerWidth === 'object' ? drawerWidth.md : drawerWidth}
          handleDrawerToggle={handleDrawerToggle} 
          toggleTheme={toggleTheme}
          darkMode={darkMode}
        />
        
        <Sidebar 
          drawerWidth={typeof drawerWidth === 'object' ? drawerWidth.md : drawerWidth} 
          mobileOpen={mobileOpen} 
          handleDrawerToggle={handleDrawerToggle} 
        />
        
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: { 
              xs: '100%', 
              md: `calc(100% - ${typeof drawerWidth === 'object' ? drawerWidth.md : drawerWidth}px)` 
            },
            minHeight: '100vh',
            overflow: 'hidden',
            backgroundColor: customTheme.palette.background.default,
            transition: 'all 0.3s ease',
            position: 'relative',
          }}
        >
          <Toolbar />
          
          {/* Show full-screen cover for specified pages */}
          {isFullCoverPage ? (
            /* Full Screen Admin Cover */
            <Box
              sx={{
                position: 'relative',
                height: isAdminDashboard 
                  ? '100vh' 
                  : { 
                    xs: 'calc(100vh - 56px)', // Mobile height
                    sm: 'calc(100vh - 64px)', // Tablet height
                    md: '80vh',               // Desktop height
                  },
                width: '100%',
                marginTop: -8, // Offset toolbar
                marginBottom: 0,
                marginLeft: 0,
                marginRight: 0,
                backgroundImage: isAdminDashboard 
                  ? 'linear-gradient(135deg, rgba(25, 118, 210, 0.95), rgba(245, 0, 87, 0.95))'
                  : 'linear-gradient(135deg, rgba(25, 118, 210, 0.9), rgba(245, 0, 87, 0.9))',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 0,
                overflow: 'hidden',
                padding: { 
                  xs: '60px 0 20px', // Mobile padding
                  sm: '70px 0 20px', // Tablet padding
                  md: '60px 0 20px'  // Desktop padding
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundImage: isAdminDashboard 
                    ? 'radial-gradient(circle at 20% 25%, rgba(255, 255, 255, 0.2) 5%, transparent 5.5%), radial-gradient(circle at 80% 70%, rgba(255, 255, 255, 0.2) 5%, transparent 5.5%), radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.1) 8%, transparent 8.5%), radial-gradient(circle at 15% 85%, rgba(255, 255, 255, 0.15) 3%, transparent 3.5%), radial-gradient(circle at 85% 15%, rgba(255, 255, 255, 0.15) 3%, transparent 3.5%)'
                    : 'radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.15) 8%, transparent 8.5%), radial-gradient(circle at 70% 65%, rgba(255, 255, 255, 0.15) 8%, transparent 8.5%), radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.08) 6%, transparent 6.5%)',
                  backgroundSize: isAdminDashboard ? '120px 120px, 120px 120px, 100px 100px, 80px 80px, 80px 80px' : '60px 60px, 60px 60px, 70px 70px',
                  backgroundPosition: '0 0, 0 0, 0 0, 0 0, 0 0',
                  zIndex: -1,
                }
              }}
            >
              <Container
                maxWidth={false}
                sx={{
                  zIndex: 1,
                  px: { xs: 2, sm: 3, md: 4 },
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: { xs: 'center', md: isAdminDashboard ? 'center' : 'flex-start' },
                  flex: 1,
                  mt: { xs: 4, md: 0 }
                }}
              >
                <Box
                  sx={{
                    textAlign: { xs: 'center', md: isAdminDashboard ? 'center' : 'left' },
                    width: '100%',
                    maxWidth: { xs: '100%', md: isAdminDashboard ? '85%' : '70%' },
                    mx: isAdminDashboard ? 'auto' : 'inherit',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: { xs: 'center', md: isAdminDashboard ? 'center' : 'flex-start' },
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ width: '100%' }}
                  >
                    <Typography
                      variant={isAdminDashboard ? "h1" : "h2"}
                      sx={{
                        color: '#fff',
                        fontWeight: 'bold',
                        mb: isAdminDashboard ? { xs: 2, sm: 3, md: 4 } : { xs: 2, sm: 2.5, md: 3 },
                        fontSize: isAdminDashboard 
                          ? { xs: '1.8rem', sm: '2.5rem', md: '3.25rem', lg: '3.75rem' }
                          : { xs: '1.6rem', sm: '2.2rem', md: '2.75rem', lg: '3rem' },
                        lineHeight: { xs: 1.3, md: 1.2 },
                        textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        width: '100%',
                        wordWrap: 'break-word',
                        hyphens: 'auto',
                      }}
                    >
                      {isAdminDashboard 
                        ? 'School Management Dashboard'
                        : location.pathname.includes('/admin/settings') || location.pathname.includes('/admin/setting')
                          ? 'System Settings & Configuration'
                          : location.pathname.includes('/admin/report') || location.pathname.includes('/admin/reports')
                            ? 'School Reports & Analytics'
                            : location.pathname.includes('/admin/classes')
                              ? 'Class Management'
                              : location.pathname.includes('/admin/students')
                                ? 'Student Management'
                                : location.pathname.includes('/admin/teachers')
                                  ? 'Teacher Management'
                                  : 'School Management System'}
                    </Typography>
                    
                    <Typography
                      variant={isAdminDashboard ? "h4" : "h5"}
                      sx={{
                        color: 'rgba(255,255,255,0.95)',
                        mb: isAdminDashboard ? { xs: 3, sm: 4, md: 5, lg: 6 } : { xs: 3, sm: 3.5, md: 4 },
                        fontSize: isAdminDashboard 
                          ? { xs: '0.95rem', sm: '1.15rem', md: '1.35rem', lg: '1.5rem' }
                          : { xs: '0.9rem', sm: '1rem', md: '1.2rem', lg: '1.35rem' },
                        lineHeight: { xs: 1.6, md: 1.5 },
                        textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                        fontWeight: 'normal',
                        maxWidth: isAdminDashboard ? { xs: '100%', md: 900 } : { xs: '100%', md: 750 },
                        mx: isAdminDashboard ? 'auto' : 'inherit',
                        width: '100%',
                      }}
                    >
                      {isAdminDashboard
                        ? 'Efficiently manage your entire school operations from a centralized administrator dashboard with real-time analytics and comprehensive management tools'
                        : location.pathname.includes('/admin/settings') || location.pathname.includes('/admin/setting')
                          ? 'Configure system preferences, user permissions, and school-wide settings for optimal operation'
                          : location.pathname.includes('/admin/report') || location.pathname.includes('/admin/reports')
                            ? 'Comprehensive analytics and reports to track school performance, student progress, and resource allocation'
                            : location.pathname.includes('/admin/classes')
                              ? 'View and manage all classes, assign teachers, and track class details across the school'
                              : location.pathname.includes('/admin/students')
                                ? 'Manage student enrollment, profiles, academic progress and related information'
                                : location.pathname.includes('/admin/teachers')
                                  ? 'Oversee faculty information, teaching assignments, and professional details'
                                  : 'Complete solution for managing students, teachers, classes, attendance, grades and resources efficiently'}
                    </Typography>
                    
                    <Box
                      sx={{
                        display: 'flex',
                        gap: { xs: 1.5, sm: 2, md: 3 },
                        mt: { xs: 2, sm: 2.5, md: 3 },
                        flexWrap: 'wrap',
                        justifyContent: { xs: 'center', md: isAdminDashboard ? 'center' : 'flex-start' },
                        width: '100%',
                      }}
                    >
                      <Button
                        variant="contained"
                        size={isMobile ? "medium" : "large"}
                        sx={{
                          bgcolor: isAdminDashboard ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.15)',
                          backdropFilter: 'blur(8px)',
                          color: '#fff',
                          fontWeight: 'bold',
                          fontSize: { xs: '0.85rem', sm: '0.9rem', md: '1rem' },
                          px: { xs: 3, md: 4 },
                          py: { xs: 1.2, sm: 1.5, md: isAdminDashboard ? 1.8 : 1.5 },
                          minWidth: isAdminDashboard 
                            ? { xs: 140, sm: 160, md: 180 } 
                            : { xs: 'auto', md: 'auto' },
                          '&:hover': {
                            bgcolor: isAdminDashboard ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.25)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
                          },
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {isAdminDashboard
                          ? 'Explore Dashboard' 
                          : location.pathname.includes('/admin/settings') || location.pathname.includes('/admin/setting')
                            ? 'Manage Settings'
                            : location.pathname.includes('/admin/report') || location.pathname.includes('/admin/reports')
                              ? 'Generate Report'
                              : location.pathname.includes('/admin/classes')
                                ? 'Add New Class'
                                : location.pathname.includes('/admin/students')
                                  ? 'Add New Student'
                                  : location.pathname.includes('/admin/teachers')
                                    ? 'Add New Teacher'
                                    : 'Manage School'}
                      </Button>
                      
                      <Button
                        variant="outlined"
                        color="inherit"
                        size={isMobile ? "medium" : "large"}
                        onClick={scrollToContent}
                        sx={{
                          borderColor: 'rgba(255,255,255,0.5)',
                          color: '#fff',
                          fontSize: { xs: '0.85rem', sm: '0.9rem', md: '1rem' },
                          px: { xs: 2.5, md: 3 },
                          py: { xs: 1.2, sm: 1.5, md: isAdminDashboard ? 1.8 : 1.5 },
                          minWidth: isAdminDashboard 
                            ? { xs: 140, sm: 160, md: 180 } 
                            : { xs: 'auto', md: 'auto' },
                          '&:hover': {
                            borderColor: '#fff',
                            bgcolor: 'rgba(255,255,255,0.1)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 5px 15px rgba(0,0,0,0.08)',
                          },
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {isAdminDashboard ? 'View Statistics' : 'View Dashboard'}
                      </Button>
                    </Box>
                  </motion.div>
                </Box>
              </Container>
              
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 'auto',
                  mb: { xs: 1.5, sm: 2, md: 3 },
                }}
              >
                <Button
                  onClick={scrollToContent}
                  color="inherit"
                  size={isMobile ? "small" : "medium"}
                  sx={{
                    color: '#fff',
                    textTransform: 'none',
                    opacity: 0.8,
                    '&:hover': {
                      opacity: 1,
                      bgcolor: 'rgba(255,255,255,0.1)',
                      transform: 'translateY(-2px)',
                    },
                    fontSize: { xs: '0.85rem', sm: '0.9rem', md: '0.95rem' },
                    transition: 'all 0.2s ease',
                    borderRadius: '20px',
                    px: { xs: 2, md: 2.5 },
                    py: { xs: 0.5, md: 0.8 },
                  }}
                  endIcon={
                    <Box
                      sx={{
                        animation: 'bounce 1.5s infinite',
                        '@keyframes bounce': {
                          '0%, 20%, 50%, 80%, 100%': {
                            transform: 'translateY(0)'
                          },
                          '40%': {
                            transform: 'translateY(-12px)'
                          },
                          '60%': {
                            transform: 'translateY(-6px)'
                          }
                        },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ArrowDownwardIcon fontSize={isMobile ? "small" : "medium"} />
                    </Box>
                  }
                >
                  Scroll Down
                </Button>
              </Box>
            </Box>
          ) : (
            /* Normal header for non-cover pages */
            <Box
              sx={{
                position: 'relative',
                height: { xs: 100, sm: 120, md: 140 },
                mb: { xs: 2, sm: 3 },
                width: '100%',
                background: darkMode 
                  ? `linear-gradient(135deg, ${alpha(customTheme.palette.primary.dark, 0.9)}, ${alpha(customTheme.palette.secondary.dark, 0.9)})`
                  : `linear-gradient(135deg, ${alpha(customTheme.palette.primary.main, 0.85)}, ${alpha(customTheme.palette.secondary.main, 0.85)})`,
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: darkMode 
                    ? `radial-gradient(circle at 25% 25%, ${alpha(customTheme.palette.primary.light, 0.15)} 10%, transparent 10.5%),
                       radial-gradient(circle at 75% 75%, ${alpha(customTheme.palette.secondary.light, 0.15)} 10%, transparent 10.5%),
                       radial-gradient(circle at 50% 50%, ${alpha('#ffffff', 0.08)} 8%, transparent 8.5%)`
                    : `radial-gradient(circle at 25% 25%, ${alpha(customTheme.palette.primary.light, 0.15)} 10%, transparent 10.5%),
                       radial-gradient(circle at 75% 75%, ${alpha(customTheme.palette.secondary.light, 0.15)} 10%, transparent 10.5%),
                       radial-gradient(circle at 50% 50%, ${alpha('#ffffff', 0.15)} 8%, transparent 8.5%)`,
                  backgroundSize: '60px 60px, 60px 60px, 80px 80px',
                  backgroundPosition: '0 0, 0 0, 0 0',
                  zIndex: 0,
                },
              }}
            >
              <Container
                maxWidth={false}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 1,
                  px: { xs: 2, sm: 3, md: 4 },
                  width: '100%',
                }}
              >
                <Typography 
                  variant="h4" 
                  fontWeight="bold" 
                  sx={{ 
                    color: '#fff',
                    mb: 1,
                    fontSize: { xs: '1.35rem', sm: '1.5rem', md: '1.75rem' },
                    lineHeight: 1.2,
                    textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                  }}
                >
                  School Management System
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    color: alpha('#fff', 0.9),
                    maxWidth: 600,
                    fontSize: { xs: '0.85rem', sm: '0.9rem', md: '1rem' },
                    display: { xs: 'none', sm: 'block' },
                    textShadow: '0 1px 1px rgba(0,0,0,0.15)',
                  }}
                >
                  Manage students, teachers, classes and school resources efficiently
                </Typography>
              </Container>
            </Box>
          )}

          <Container 
            id="admin-content"
            maxWidth={false}
            disableGutters
            sx={{ 
              width: '100%',
              px: { 
                xs: 1.5,  // Smaller padding on mobile 
                sm: 2.5,  // Medium padding on tablet
                md: 3.5   // Larger padding on desktop
              },
              pb: { xs: 2, sm: 3, md: 4 },
              ...(isFullCoverPage ? {
                mt: { 
                  xs: -20,  // Less negative margin on mobile
                  sm: -30,  // Medium negative margin on tablet
                  md: -50   // Larger negative margin on desktop
                },
                position: 'relative',
                zIndex: 1,
                scrollMarginTop: { xs: '56px', sm: '64px' }, // Adjust for different header heights
                bgcolor: customTheme.palette.background.default,
                borderRadius: { 
                  xs: '16px 16px 0 0', // Smaller radius on mobile
                  sm: '24px 24px 0 0'  // Larger radius on larger screens
                },
                boxShadow: '0px -4px 20px rgba(0,0,0,0.1)',
                minHeight: '100vh',
              } : {
                mt: 0,
              }),
            }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: isFullCoverPage ? 0.2 : 0 }}
              style={{ width: '100%' }}
            >
              <Box sx={{ 
                px: { 
                  xs: 1.5,  // Smaller padding on mobile 
                  sm: 2.5,  // Medium padding on tablet
                  md: 3.5   // Larger padding on desktop
                },
                width: '100%'
              }}>
                <Outlet />
              </Box>
            </motion.div>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default AdminLayout;
