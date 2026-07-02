import React, { useState } from 'react';
import { Container, Box, Typography, TextField, Button, Paper, Link, Alert } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import EmailIcon from '@mui/icons-material/Email';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email) {
      setError('Please provide an email address.');
      return;
    }

    setLoading(true);
    try {
      const data = await forgotPassword(email);
      setSuccess(data.message || 'Password reset link sent! Check your email or console logs.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper sx={{ p: 4, width: '100%', borderRadius: 3 }}>
          <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
            <EmailIcon color="primary" sx={{ fontSize: 44, mb: 1.5 }} />
            <Typography variant="h5" fontWeight="bold">
              Recover Password
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 0.5 }}>
              Enter your email address and we'll send you a password reset link.
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>{success}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />

            <Button 
              type="submit" 
              fullWidth 
              variant="contained" 
              color="primary" 
              disabled={loading}
              sx={{ mt: 3, mb: 2, py: 1.25 }}
            >
              Send Recovery Link
            </Button>

            <Box display="flex" justifyContent="center" mt={2}>
              <Link href="/login" sx={{ textDecoration: 'none', fontWeight: 'bold' }}>
                Back to Sign In
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}
