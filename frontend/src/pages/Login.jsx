import React, { useState, useEffect } from 'react';
import { Container, Box, Typography, TextField, Button, Paper, Link, Alert, InputAdornment, IconButton, Checkbox, FormControlLabel } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import BusinessIcon from '@mui/icons-material/Business';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('expired') === 'true') {
      setInfoMessage('Your session has expired. Please log in again.');
    } else if (params.get('registered') === 'true') {
      setSuccessMessage('Registration successful! Please sign in with your credentials.');
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setSuccessMessage('');

    if (!usernameOrEmail || !password) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      await login(usernameOrEmail, password);
      // Remember me logic can be stored locally if desired
      if (rememberMe) {
        localStorage.setItem('vms_remembered_user', usernameOrEmail);
      } else {
        localStorage.removeItem('vms_remembered_user');
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please verify your credentials.');
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('vms_remembered_user');
    if (savedUser) {
      setUsernameOrEmail(savedUser);
      setRememberMe(true);
    }
  }, []);

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper sx={{ p: 4, width: '100%', borderRadius: 3, boxShadow: '0 8px 24px rgba(0,0,0,0.05)' }}>
          <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
            <BusinessIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h5" fontWeight="800" color="primary.main" sx={{ letterSpacing: '-0.5px' }}>
              CEIPAL VMS
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Staffing Requisitions & Vendor Management Portal
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          {infoMessage && <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>{infoMessage}</Alert>}
          {successMessage && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>{successMessage}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="usernameOrEmail"
              label="Username or Email"
              name="usernameOrEmail"
              autoComplete="username"
              autoFocus
              value={usernameOrEmail}
              onChange={(e) => setUsernameOrEmail(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            
            <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5, mb: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox 
                    value="remember" 
                    color="primary" 
                    checked={rememberMe} 
                    onChange={(e) => setRememberMe(e.target.checked)} 
                  />
                }
                label={<Typography variant="body2">Remember Me</Typography>}
              />
              <Link href="/forgot-password" variant="body2" sx={{ textDecoration: 'none', fontWeight: 600 }}>
                Forgot Password?
              </Link>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              sx={{ py: 1.25, fontSize: '0.95rem', mb: 1, fontWeight: 'bold' }}
            >
              Sign In
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}
