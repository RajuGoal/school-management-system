// @ts-ignore
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { School as SchoolIcon, Lock as LockIcon, Email as EmailIcon, Person as PersonIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Controller, useForm, FieldValues } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { loginSchema } from '../utils/validationSchemas';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/common/AlertMessage';

interface LoginFormInputs extends FieldValues {
  email: string;
  password: string;
  username: string;
}

const Login: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { login, teacherLogin, isAuthenticated, isAdmin, isTeacher, isStudent, error: authError } = useAuth();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTeacherLogin, setIsTeacherLogin] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: yupResolver(loginSchema) as any,
    defaultValues: {
      email: '',
      password: '',
      username: ''
    },
  });

  useEffect(() => {
    // Redirect if already authenticated
    if (isAuthenticated) {
      if (isAdmin) {
        navigate('/admin/dashboard');
      } else if (isTeacher) {
        navigate('/teacher/dashboard');
      } else if (isStudent) {
        navigate('/student/dashboard');
      }
    }
  }, [isAuthenticated, isAdmin, isTeacher, isStudent, navigate]);

  const onSubmit = async (data: LoginFormInputs) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      let success;
      
      if (isTeacherLogin) {
        // Use teacher login with username
        console.log(`Attempting teacher login with username: ${data.username}`);
        success = await teacherLogin(data.username || '', data.password);
        console.log(`Teacher login attempt result: ${success ? 'success' : 'failed'}`);
        
        if (!success) {
          console.error('Teacher login failed:', authError);
          setError(authError || 'Teacher login failed. Please check your username and password.');
        }
      } else {
        // Use regular login with email
        console.log(`Attempting regular login with email: ${data.email}`);
        success = await login(data.email, data.password);
        console.log(`Regular login attempt result: ${success ? 'success' : 'failed'}`);
        
        if (!success) {
          setError(authError || 'Invalid email or password');
        }
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'An error occurred during login');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = (email: string, password: string, role: string) => {
    if (role === 'teacher') {
      setIsTeacherLogin(true); // Switch to teacher login mode
      setValue('username', 'teacher');
      setValue('password', 'teacher123');
    } else {
      setIsTeacherLogin(false); // Switch to regular email login mode
      setValue('email', email);
      setValue('password', password);
    }
  };

  const handleLoginTypeChange = () => {
    setIsTeacherLogin(!isTeacherLogin);
    setValue('email', '');
    setValue('username', '');
    setValue('password', '');
  };

  const roles = [
    { value: 'admin', label: 'Admin' },
    { value: 'teacher', label: 'Teacher' },
    { value: 'student', label: 'Student' }
  ];

  return (
    <Container maxWidth="sm" sx={{ display: 'flex', minHeight: '100vh', alignItems: 'center' }}>
      <Box width="100%" my={4}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <SchoolIcon sx={{ fontSize: 60, color: theme.palette.primary.main, mb: 2 }} />
            </motion.div>
            <Typography variant="h4" component="h1" fontWeight="bold" align="center" gutterBottom>
              School Management System
            </Typography>
            <Typography variant="body1" color="textSecondary" align="center">
              Log in to access your account
            </Typography>
          </Box>

          <Card elevation={4}>
            <CardContent sx={{ p: 4 }}>
              {error && (
                <AlertMessage 
                  type="error" 
                  message={error} 
                  open={!!error}
                  onClose={() => setError(null)}
                />
              )}
              
              <Box sx={{ mb: 2 }}>
                <FormControlLabel
                  control={
                    <Switch 
                      checked={isTeacherLogin}
                      onChange={handleLoginTypeChange}
                      color="primary"
                    />
                  }
                  label={isTeacherLogin ? "Login as Teacher (Username)" : "Login with Email"}
                />
              </Box>
              
              <Box 
                component="form" 
                onSubmit={handleSubmit(onSubmit)}
              >
                <Stack spacing={3}>
                  {isTeacherLogin ? (
                    <Controller
                      name="username"
                      control={control}
                      render={({ field }: { field: any }) => (
                        <TextField
                          {...field}
                          label="Username"
                          variant="outlined"
                          fullWidth
                          InputProps={{
                            startAdornment: <PersonIcon color="action" sx={{ mr: 1 }} />,
                          }}
                          error={!!errors.username}
                          helperText={errors.username?.message}
                        />
                      )}
                    />
                  ) : (
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }: { field: any }) => (
                        <TextField
                          {...field}
                          label="Email Address"
                          variant="outlined"
                          fullWidth
                          InputProps={{
                            startAdornment: <EmailIcon color="action" sx={{ mr: 1 }} />,
                          }}
                          error={!!errors.email}
                          helperText={errors.email?.message}
                        />
                      )}
                    />
                  )}
                  
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }: { field: any }) => (
                      <TextField
                        {...field}
                        label="Password"
                        type="password"
                        variant="outlined"
                        fullWidth
                        InputProps={{
                          startAdornment: <LockIcon color="action" sx={{ mr: 1 }} />,
                        }}
                        error={!!errors.password}
                        helperText={errors.password?.message}
                      />
                    )}
                  />
                  
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                    disabled={isSubmitting}
                    sx={{ 
                      py: 1.5,
                      mt: 1,
                      fontWeight: 'bold',
                      fontSize: '1rem',
                    }}
                  >
                    {isSubmitting ? 'Logging in...' : 'Login'}
                  </Button>
                </Stack>
              </Box>
              
              <Box mt={3}>
                <Divider>
                  <Typography variant="body2" color="textSecondary" sx={{ px: 2 }}>
                    Demo Accounts
                  </Typography>
                </Divider>
                
                <Box mt={2} display="flex" gap={2} flexWrap="wrap">
                  <Button
                    variant="outlined"
                    color="primary"
                    sx={{ mb: 1 }}
                    fullWidth
                    onClick={() => fillDemoCredentials('admin@school.com', 'admin123', 'admin')}
                  >
                    Admin Demo
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    sx={{ mb: 1 }}
                    fullWidth
                    onClick={() => fillDemoCredentials('teacher@school.com', 'teacher123', 'teacher')}
                  >
                    Teacher Demo
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    fullWidth
                    onClick={() => fillDemoCredentials('student@school.com', 'student123', 'student')}
                  >
                    Student Demo
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
          
          <Box mt={3} textAlign="center">
            <Typography variant="body2" color="textSecondary">
              © {new Date().getFullYear()} School Management System. All rights reserved.
            </Typography>
          </Box>
        </motion.div>
      </Box>
    </Container>
  );
};

export default Login; 