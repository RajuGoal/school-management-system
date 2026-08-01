// @ts-ignore
import React from 'react';
import { Box, Typography, Button, Stack, SxProps, Theme } from '@mui/material';
import { motion } from 'framer-motion';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actionText?: string;
  onActionClick?: () => void;
  sx?: SxProps<Theme>;
}

const PageHeader = ({
  title,
  subtitle,
  actionText,
  onActionClick,
  sx = {},
}: PageHeaderProps): React.ReactElement => {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 3,
        ...sx,
      }}
    >
      <Stack spacing={1}>
        <Typography variant="h4" fontWeight="bold" component="h1">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="subtitle1" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Stack>

      {actionText && onActionClick && (
        <Button
          component={motion.button}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          variant="contained"
          color="primary"
          onClick={onActionClick}
        >
          {actionText}
        </Button>
      )}
    </Box>
  );
};

export default PageHeader; 