import React from 'react';
import { Container, Box, Typography, Button, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 10, mb: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <ErrorOutlineIcon color="warning" sx={{ fontSize: 72, mb: 2 }} />
          <Typography variant="h4" gutterBottom fontWeight="bold">
            404 - Not Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            The page you are trying to visit does not exist or has been relocated to another workspace directory.
          </Typography>
          <Box display="flex" gap={2} justifyContent="center">
            <Button variant="contained" color="primary" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
            <Button variant="outlined" color="secondary" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}
