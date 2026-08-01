import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Button, Divider, Alert } from '@mui/material';

const TokenDebug: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [userObject, setUserObject] = useState<any>(null);
  const [apiStatus, setApiStatus] = useState<string>('Not tested');
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  
  useEffect(() => {
    // Get token and user from localStorage
    const storedToken = localStorage.getItem('token');
    setToken(storedToken);
    
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        setUserObject(JSON.parse(userStr));
      }
    } catch (error) {
      console.error('Error parsing user object:', error);
    }
  }, []);
  
  const testApiConnection = async () => {
    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      setApiStatus(response.ok ? 'Success' : 'Failed');
      setApiResponse(data);
    } catch (error) {
      setApiStatus('Error');
      setApiResponse(error instanceof Error ? { message: error.message } : error);
    } finally {
      setLoading(false);
    }
  };
  
  const clearStorage = () => {
    localStorage.clear();
    window.location.reload();
  };
  
  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>Authentication Debug</Typography>
        <Divider sx={{ mb: 3 }} />
        
        <Typography variant="h6" gutterBottom>Token Status</Typography>
        {token ? (
          <Alert severity="success" sx={{ mb: 2 }}>
            Token exists in localStorage
          </Alert>
        ) : (
          <Alert severity="error" sx={{ mb: 2 }}>
            No token found in localStorage
          </Alert>
        )}
        
        {token && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2">Token:</Typography>
            <Paper variant="outlined" sx={{ p: 2, overflow: 'auto', maxHeight: 100 }}>
              <Typography variant="body2" sx={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                {token}
              </Typography>
            </Paper>
          </Box>
        )}
        
        <Typography variant="h6" gutterBottom>User Object</Typography>
        {userObject ? (
          <Box sx={{ mb: 3 }}>
            <Paper variant="outlined" sx={{ p: 2, overflow: 'auto', maxHeight: 200 }}>
              <pre style={{ margin: 0 }}>
                {JSON.stringify(userObject, null, 2)}
              </pre>
            </Paper>
          </Box>
        ) : (
          <Alert severity="warning" sx={{ mb: 3 }}>
            No user object found in localStorage
          </Alert>
        )}
        
        <Typography variant="h6" gutterBottom>API Connection Test</Typography>
        <Box sx={{ mb: 2 }}>
          <Button 
            variant="contained" 
            onClick={testApiConnection}
            disabled={loading || !token}
            sx={{ mr: 2, mb: 2 }}
          >
            {loading ? 'Testing...' : 'Test API Connection'}
          </Button>
          
          <Typography variant="subtitle2">Status: {apiStatus}</Typography>
          
          {apiResponse && (
            <Paper variant="outlined" sx={{ p: 2, mt: 1, overflow: 'auto', maxHeight: 200 }}>
              <pre style={{ margin: 0 }}>
                {JSON.stringify(apiResponse, null, 2)}
              </pre>
            </Paper>
          )}
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            variant="contained"
            color="primary"
            onClick={() => window.location.href = '/login'}
          >
            Go to Login
          </Button>
          
          <Button 
            variant="outlined"
            color="error"
            onClick={clearStorage}
          >
            Clear Storage & Reload
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default TokenDebug; 