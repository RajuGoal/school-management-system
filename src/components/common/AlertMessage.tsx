// @ts-ignore
import React from 'react';
import { Alert, AlertTitle, Collapse, IconButton, Box } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { motion } from 'framer-motion';

interface AlertMessageProps {
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  open: boolean;
  onClose?: () => void;
}

const AlertMessage: React.FC<AlertMessageProps> = ({
  type,
  title,
  message,
  open,
  onClose,
}: AlertMessageProps) => {
  const getTitleByType = () => {
    if (title) return title;
    
    switch (type) {
      case 'success': return 'Success';
      case 'error': return 'Error';
      case 'warning': return 'Warning';
      case 'info': return 'Information';
      default: return 'Notice';
    }
  };

  return (
    <Collapse in={open}>
      <Box
        component={motion.div}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        sx={{ mb: 2 }}
      >
        <Alert
          severity={type}
          action={
            onClose && (
              <IconButton
                aria-label="close"
                color="inherit"
                size="small"
                onClick={onClose}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            )
          }
        >
          <AlertTitle>{getTitleByType()}</AlertTitle>
          {message}
        </Alert>
      </Box>
    </Collapse>
  );
};

export default AlertMessage; 