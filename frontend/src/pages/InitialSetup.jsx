import React, { useState, useEffect } from 'react';
import { Container, Box, Typography, TextField, Button, Paper, Alert, Grid, MenuItem, CircularProgress } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../services/api';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';

const COUNTRIES = ['United States', 'India', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France'];
const TIMEZONES = ['GMT', 'EST', 'PST', 'IST', 'CET', 'AEST', 'UTC'];
const CURRENCIES = ['USD ($)', 'INR (₹)', 'EUR (€)', 'GBP (£)', 'CAD ($)', 'AUD ($)'];

export default function InitialSetup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const forceMode = searchParams.get('force') === 'true';
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    companyName: '',
    companyDomain: '',
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    country: 'United States',
    timeZone: 'UTC',
    currency: 'USD ($)',
  });

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await API.get('/api/auth/setup/status');
        if (res.data && res.data.exists && !forceMode) {
          navigate('/login');
        }
      } catch (err) {
        console.error(err);
        setError('Could not connect to authentication gateway service to check setup status.');
      } finally {
        setChecking(false);
      }
    };
    checkStatus();
  }, [navigate, forceMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const username = (formData.firstName + formData.lastName).toLowerCase().replace(/[^a-z0-9]/g, '');
      const payload = {
        username: username || 'admin',
        email: formData.email,
        password: formData.password,
        role: 'SUPER_ADMIN',
        companyName: formData.companyName,
        companyDomain: formData.companyDomain,
        country: formData.country,
        timeZone: formData.timeZone,
        currency: formData.currency,
        firstName: formData.firstName,
        lastName: formData.lastName,
        mobileNumber: formData.mobileNumber,
      };

      await API.post('/api/auth/register?force=' + forceMode, payload);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Initial setup configuration failed. Please verify fields.');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2, fontWeight: 600 }}>Analyzing system setup status...</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 6, mb: 6, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper sx={{ p: 5, width: '100%', borderRadius: 4, boxShadow: '0 8px 32px rgba(0,0,0,0.06)' }}>
          <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
            <SettingsSuggestIcon color="primary" sx={{ fontSize: 52, mb: 1.5 }} />
            <Typography variant="h4" fontWeight="800" sx={{ letterSpacing: '-0.5px' }}>
              VMS Initial System Setup
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Provision the enterprise tenancy configurations and primary Super Admin credentials
            </Typography>
            {forceMode && (
              <Alert severity="warning" sx={{ mt: 2, borderRadius: 2 }}>
                Force mode enabled - This will recreate the Super Admin account even if one already exists
              </Alert>
            )}
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
          {success && (
            <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
              System successfully initialized! Redirecting you to login portal...
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: 'primary.main', mb: 2 }}>
              1. Enterprise Details
            </Typography>
            <Grid container spacing={3} mb={4}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  name="companyName"
                  label="Company Name"
                  placeholder="e.g. Acme Corporation"
                  value={formData.companyName}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  name="companyDomain"
                  label="Company Domain"
                  placeholder="e.g. acme.com"
                  value={formData.companyDomain}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  name="country"
                  label="Country"
                  value={formData.country}
                  onChange={handleChange}
                >
                  {COUNTRIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  name="timeZone"
                  label="Time Zone"
                  value={formData.timeZone}
                  onChange={handleChange}
                >
                  {TIMEZONES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  name="currency"
                  label="Base Currency"
                  value={formData.currency}
                  onChange={handleChange}
                >
                  {CURRENCIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
              </Grid>
            </Grid>

            <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: 'primary.main', mb: 2 }}>
              2. Super Admin Credentials
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  name="firstName"
                  label="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  name="lastName"
                  label="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  type="email"
                  name="email"
                  label="Super Admin Email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="mobileNumber"
                  label="Mobile Number"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  type="password"
                  name="password"
                  label="Password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  type="password"
                  name="confirmPassword"
                  label="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              disabled={loading || success}
              sx={{ py: 1.5, fontSize: '1rem', fontWeight: 'bold', mt: 5 }}
            >
              {loading ? <CircularProgress size={24} /> : 'Complete Initialization'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}
