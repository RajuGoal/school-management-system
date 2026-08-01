import React from 'react';
import { Box, Typography, Button, Paper, Divider } from '@mui/material';

interface ErrorBoundaryFallbackProps {
  error: Error;
  errorInfo?: React.ErrorInfo;
  resetErrorBoundary?: () => void;
}

const ErrorBoundaryFallback: React.FC<ErrorBoundaryFallbackProps> = ({
  error,
  errorInfo,
  resetErrorBoundary
}) => {
  // Extract useful information for debugging
  const userAgent = navigator.userAgent;
  const url = window.location.href;
  const path = window.location.pathname;
  
  // Function to check authentication
  const checkAuth = () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    let user = null;
    
    try {
      if (userStr) {
        user = JSON.parse(userStr);
      }
    } catch (e) {
      console.error('Error parsing user data from localStorage', e);
    }
    
    return {
      hasToken: !!token,
      tokenLength: token?.length || 0,
      hasUser: !!userStr,
      userRole: user?.role || 'none'
    };
  };
  
  const authInfo = checkAuth();
  
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: 3,
        bgcolor: '#f5f5f5'
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          maxWidth: 800,
          width: '100%',
          borderRadius: 2
        }}
      >
        <Typography variant="h4" color="error" gutterBottom>
          Something went wrong
        </Typography>
        
        <Typography variant="body1" sx={{ mb: 3 }}>
          {error.message || 'An unknown error occurred'}
        </Typography>
        
        <Divider sx={{ mb: 3 }} />
        
        <Typography variant="h6" gutterBottom>
          Debugging Information
        </Typography>
        
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2">Error Name:</Typography>
          <Typography variant="body2" sx={{ mb: 1, fontFamily: 'monospace' }}>
            {error.name}
          </Typography>
          
          <Typography variant="subtitle2">Error Stack:</Typography>
          <Box
            sx={{
              bgcolor: '#f8f8f8',
              p: 2,
              borderRadius: 1,
              mb: 2,
              maxHeight: 200,
              overflow: 'auto'
            }}
          >
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {error.stack}
            </pre>
          </Box>
          
          {errorInfo && (
            <>
              <Typography variant="subtitle2">Component Stack:</Typography>
              <Box
                sx={{
                  bgcolor: '#f8f8f8',
                  p: 2,
                  borderRadius: 1,
                  mb: 2,
                  maxHeight: 200,
                  overflow: 'auto'
                }}
              >
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {errorInfo.componentStack}
                </pre>
              </Box>
            </>
          )}
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2">Page URL:</Typography>
          <Typography variant="body2" sx={{ mb: 1, fontFamily: 'monospace' }}>
            {url}
          </Typography>
          
          <Typography variant="subtitle2">Path:</Typography>
          <Typography variant="body2" sx={{ mb: 1, fontFamily: 'monospace' }}>
            {path}
          </Typography>
          
          <Typography variant="subtitle2">Browser:</Typography>
          <Typography variant="body2" sx={{ mb: 1, fontFamily: 'monospace' }}>
            {userAgent}
          </Typography>
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2">Authentication:</Typography>
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            Has token: {authInfo.hasToken ? 'Yes' : 'No'}<br />
            Token length: {authInfo.tokenLength}<br />
            Has user data: {authInfo.hasUser ? 'Yes' : 'No'}<br />
            User role: {authInfo.userRole}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button 
            variant="contained" 
            color="primary"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </Button>
          
          {resetErrorBoundary && (
            <Button 
              variant="outlined"
              onClick={resetErrorBoundary}
            >
              Try Again
            </Button>
          )}
          
          <Button 
            variant="outlined" 
            color="error"
            onClick={() => {
              localStorage.clear();
              window.location.href = '/login';
            }}
          >
            Clear Data & Redirect to Login
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ErrorBoundaryFallback; 