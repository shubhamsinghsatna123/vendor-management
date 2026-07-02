import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Divider,
  Button,
  Card,
  CardContent,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

export default function UserProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <Box maxWidth="md" sx={{ mx: 'auto', py: 4 }}>
      {/* Title */}
      <Typography variant="h4" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.5px' }}>
        My Profile Account
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Manage your user parameters and security policies.
      </Typography>

      <Grid container spacing={4}>
        {/* Left Side: Avatar & Bio */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 3 }}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', mx: 'auto', mb: 2, fontSize: '2rem', fontWeight: 'bold' }}>
              {user ? user.username.substring(0, 2).toUpperCase() : 'US'}
            </Avatar>
            <Typography variant="h6" fontWeight="bold">
              {user ? user.username : 'User'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>
              Portal Role: {user ? user.role : 'Guest'}
            </Typography>
          </Paper>
        </Grid>

        {/* Right Side: Details Form */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 4, borderRadius: 3, mb: 4 }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
              <PersonIcon color="primary" /> Profile Specifications
            </Typography>
            <Divider sx={{ my: 1.5 }} />

            <Grid container spacing={3} mt={1}>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">ACCOUNT USERNAME</Typography>
                <Typography variant="body2" fontWeight={600}>{user ? user.username : 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">REGISTERED EMAIL</Typography>
                <Typography variant="body2" fontWeight={600}>{user ? user.email || `${user.username.toLowerCase()}@vms.com` : 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">ORGANIZATION ROLE</Typography>
                <Typography variant="body2" fontWeight={600}>{user ? user.role : 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">STATUS</Typography>
                <Typography variant="body2" fontWeight={600} color="success.main">Active Verified</Typography>
              </Grid>
            </Grid>
          </Paper>

          {/* Security details */}
          <Paper sx={{ p: 4, borderRadius: 3 }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
              <SecurityIcon color="primary" /> Security & Passwords
            </Typography>
            <Divider sx={{ my: 1.5 }} />
            
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
              <Box>
                <Typography variant="body2" fontWeight={600}>Update Account Password</Typography>
                <Typography variant="caption" color="text.secondary">We recommend choosing a unique, secure password.</Typography>
              </Box>
              <Button 
                variant="outlined" 
                endIcon={<KeyboardArrowRightIcon />}
                onClick={() => navigate('/change-password')}
              >
                Change
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
