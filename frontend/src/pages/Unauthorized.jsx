import React from 'react';
import { Container, Box, Typography, Button, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import SecurityErrorIcon from '@mui/icons-material/Security';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 10, mb: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <SecurityErrorIcon color="error" sx={{ fontSize: 72, mb: 2 }} />
          <Typography variant="h4" gutterBottom fontWeight="bold" color="error.main">
            403 - Access Denied
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            You do not have the required role authorizations to view this resource. Please contact your system administrator if you think this is a mistake.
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
