import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LockOutlined as LockIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBack = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <Container maxWidth="md">
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        textAlign="center"
        py={5}
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box
            display="flex"
            justifyContent="center"
            mb={4}
          >
            <LockIcon color="error" sx={{ fontSize: 80 }} />
          </Box>

          <Typography variant="h3" component="h1" fontWeight="bold" gutterBottom>
            Access Denied
          </Typography>
          <Typography variant="h6" color="textSecondary" paragraph>
            You don't have permission to access this page.
          </Typography>
          
          <Box display="flex" justifyContent="center" gap={2} mt={4}>
            <Button
              variant="outlined"
              color="primary"
              size="large"
              startIcon={<ArrowBackIcon />}
              onClick={handleBack}
            >
              Go Back
            </Button>
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={handleLogout}
            >
              Log Out
            </Button>
          </Box>
        </motion.div>
      </Box>
    </Container>
  );
};

export default Unauthorized; 