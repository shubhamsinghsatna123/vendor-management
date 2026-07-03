import React, { useState, useEffect } from 'react';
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
  Chip,
  CircularProgress,
  Alert,
  Card,
  CardContent
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import BusinessIcon from '@mui/icons-material/Business';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import API from '../services/api';

export default function UserProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await API.get('/api/users/me');
        setProfile(res.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch user profile specifications.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" py={12} flexGrow={1}>
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2, fontWeight: 600 }}>Syncing profile credentials...</Typography>
      </Box>
    );
  }

  // Fallback to auth context if endpoint call fails
  const viewData = profile || user || {};
  const isRecruiter = viewData.role === 'RECRUITER';
  const isStaff = viewData.role === 'SUPER_ADMIN' || viewData.role === 'ADMIN';

  // Display Name logic
  const displayName = viewData.firstName 
    ? `${viewData.firstName} ${viewData.lastName || ''}` 
    : viewData.username;

  return (
    <Box maxWidth="lg" sx={{ mx: 'auto', py: 4, px: 2 }}>
      {/* Title & Description */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
          My Profile Account
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Manage your user parameters, organization alignments, and security policies.
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={4}>
        {/* Left Column: Summary Bio Card */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Avatar sx={{ width: 96, height: 96, bgcolor: 'primary.main', mx: 'auto', mb: 2.5, fontSize: '2.5rem', fontWeight: 'bold' }}>
              {displayName ? displayName.substring(0, 2).toUpperCase() : 'US'}
            </Avatar>
            <Typography variant="h6" fontWeight="bold">
              {displayName}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              @{viewData.username}
            </Typography>
            
            <Chip 
              label={viewData.role} 
              color={viewData.role === 'SUPER_ADMIN' ? 'error' : viewData.role === 'ADMIN' ? 'secondary' : 'primary'}
              size="small" 
              sx={{ fontWeight: 'bold', mt: 1, textTransform: 'uppercase' }}
            />

            {viewData.designation && (
              <Typography variant="body2" sx={{ mt: 2, fontWeight: 600, color: 'text.primary' }}>
                {viewData.designation}
              </Typography>
            )}

            {viewData.department && (
              <Typography variant="caption" color="text.secondary" display="block">
                {viewData.department} Department
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Right Column: Dynamic Form sections */}
        <Grid item xs={12} md={8} display="flex" flexDirection="column" gap={4}>
          
          {/* Card 1: Personal Details */}
          <Paper sx={{ p: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
              <PersonIcon color="primary" /> Personal Specifications
            </Typography>
            <Divider sx={{ my: 1.5 }} />

            <Grid container spacing={3} mt={0.5}>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">FIRST NAME</Typography>
                <Typography variant="body2" fontWeight={600}>{viewData.firstName || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">LAST NAME</Typography>
                <Typography variant="body2" fontWeight={600}>{viewData.lastName || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">REGISTERED EMAIL</Typography>
                <Typography variant="body2" fontWeight={600}>{viewData.email}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary" display="block">MOBILE NUMBER</Typography>
                <Typography variant="body2" fontWeight={600}>{viewData.mobileNumber || 'N/A'}</Typography>
              </Grid>
            </Grid>
          </Paper>

          {/* Card 2: Recruiter / Org details (Recruiters, Admins, Super Admins) */}
          {(isRecruiter || isStaff) && (
            <Paper sx={{ p: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
                <CorporateFareIcon color="primary" /> Organization Specifications
              </Typography>
              <Divider sx={{ my: 1.5 }} />

              <Grid container spacing={3} mt={0.5}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" display="block">EMPLOYEE ID</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.employeeId || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" display="block">REPORTING MANAGER</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.manager || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" display="block">DEPARTMENT</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.department || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" display="block">DESIGNATION</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.designation || 'N/A'}</Typography>
                </Grid>
              </Grid>
            </Paper>
          )}

          {/* Card 3: Company Setup (Visible to Staff) */}
          {isStaff && viewData.companyName && (
            <Paper sx={{ p: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
                <BusinessIcon color="primary" /> Company Setup Parameters
              </Typography>
              <Divider sx={{ my: 1.5 }} />

              <Grid container spacing={3} mt={0.5}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" display="block">COMPANY NAME</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.companyName}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary" display="block">COMPANY DOMAIN</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.companyDomain || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" color="text.secondary" display="block">COUNTRY</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.country || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" color="text.secondary" display="block">TIME ZONE</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.timeZone || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="caption" color="text.secondary" display="block">CURRENCY</Typography>
                  <Typography variant="body2" fontWeight={600}>{viewData.currency || 'N/A'}</Typography>
                </Grid>
              </Grid>
            </Paper>
          )}

          {/* Card 4: Security Actions */}
          <Paper sx={{ p: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
              <SecurityIcon color="primary" /> Security & Passwords
            </Typography>
            <Divider sx={{ my: 1.5 }} />
            
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={2} flexWrap="wrap" gap={2}>
              <Box>
                <Typography variant="body2" fontWeight={600}>Update Account Password</Typography>
                <Typography variant="caption" color="text.secondary">We recommend choosing a unique, secure password.</Typography>
              </Box>
              <Button 
                variant="outlined" 
                endIcon={<KeyboardArrowRightIcon />}
                onClick={() => navigate('/change-password')}
                sx={{ fontWeight: 'bold' }}
              >
                Change Password
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
