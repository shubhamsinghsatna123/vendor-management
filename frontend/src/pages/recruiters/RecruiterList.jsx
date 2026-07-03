import React, { useState, useEffect } from 'react';
import { 
  Container, Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Dialog, DialogTitle, DialogContent, DialogActions, TextField, 
  Grid, Alert, CircularProgress, MenuItem, Switch, FormControlLabel, Chip, Card, CardContent 
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GroupIcon from '@mui/icons-material/Group';
import API from '../../services/api';

const DEPARTMENTS = ['HR', 'Talent Acquisition', 'Staffing', 'Sales', 'Engineering'];
const DESIGNATIONS = ['Recruiting Executive', 'Senior Recruiter', 'Lead Recruiter', 'Talent Advisor', 'TA Manager'];

export default function RecruiterList() {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Dialog Open States
  const [openAdd, setOpenAdd] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Fields
  const [formData, setFormData] = useState({
    employeeId: '',
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    department: 'Talent Acquisition',
    designation: 'Recruiting Executive',
    manager: '',
    username: '',
    password: '',
    isEnabled: true
  });

  const fetchRecruiters = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/api/users?role=RECRUITER');
      setRecruiters(res.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch recruiters list. Verify you have administrator access privileges.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruiters();
  }, []);

  const handleOpenAdd = () => {
    setAddError('');
    setSuccessMsg('');
    setFormData({
      employeeId: '',
      firstName: '',
      lastName: '',
      email: '',
      mobileNumber: '',
      department: 'Talent Acquisition',
      designation: 'Recruiting Executive',
      manager: '',
      username: '',
      password: '',
      isEnabled: true
    });
    setOpenAdd(true);
  };

  const handleCloseAdd = () => {
    setOpenAdd(false);
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError('');
    setAddLoading(true);

    try {
      const payload = {
        role: 'RECRUITER',
        username: formData.username,
        email: formData.email,
        password: formData.password || null, // Auto-generate if blank
        employeeId: formData.employeeId,
        firstName: formData.firstName,
        lastName: formData.lastName,
        mobileNumber: formData.mobileNumber,
        department: formData.department,
        designation: formData.designation,
        manager: formData.manager,
        isEnabled: formData.isEnabled
      };

      await API.post('/api/auth/users', payload);
      setSuccessMsg(`Recruiter ${formData.firstName} provisioned successfully! Credentials logged/sent.`);
      fetchRecruiters();
      setTimeout(() => {
        setOpenAdd(false);
      }, 2500);
    } catch (err) {
      setAddError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to create recruiter profile. Check inputs.');
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Summary Header Card */}
      <Card sx={{ mb: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center">
              <GroupIcon color="primary" sx={{ fontSize: 40, mr: 2 }} />
              <Box>
                <Typography variant="h5" fontWeight="bold">
                  Recruiter Directory
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Manage employee records, provisioning, departments, and system status permissions
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<PersonAddIcon />}
              onClick={handleOpenAdd}
              sx={{ fontWeight: 'bold' }}
            >
              Add Recruiter
            </Button>
          </Box>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <Table>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Emp ID</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Designation</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Reporting Manager</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recruiters.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" color="text.secondary">
                      No recruiters currently registered in the database.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                recruiters.map((rec) => (
                  <TableRow key={rec.id} hover>
                    <TableCell>{rec.employeeId || 'N/A'}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {rec.firstName ? `${rec.firstName} ${rec.lastName || ''}` : rec.username}
                    </TableCell>
                    <TableCell>{rec.email}</TableCell>
                    <TableCell>{rec.department || 'N/A'}</TableCell>
                    <TableCell>{rec.designation || 'N/A'}</TableCell>
                    <TableCell>{rec.manager || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip 
                        label={rec.isEnabled ? 'Active' : 'Inactive'} 
                        color={rec.isEnabled ? 'success' : 'default'} 
                        size="small" 
                        sx={{ fontWeight: 'bold' }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add Recruiter Dialog */}
      <Dialog open={openAdd} onClose={handleCloseAdd} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          Add New Recruiter Account
        </DialogTitle>
        <form onSubmit={handleAddSubmit}>
          <DialogContent sx={{ p: 4 }}>
            {addError && <Alert severity="error" sx={{ mb: 3 }}>{addError}</Alert>}
            {successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>}

            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  required
                  name="employeeId"
                  label="Employee ID"
                  placeholder="e.g. REC-102"
                  value={formData.employeeId}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  required
                  name="firstName"
                  label="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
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
                  label="Business Email"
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
                  select
                  name="department"
                  label="Department"
                  value={formData.department}
                  onChange={handleChange}
                >
                  {DEPARTMENTS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  name="designation"
                  label="Designation"
                  value={formData.designation}
                  onChange={handleChange}
                >
                  {DESIGNATIONS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  name="manager"
                  label="Reporting Manager"
                  placeholder="e.g. Director TA"
                  value={formData.manager}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      name="isEnabled"
                      color="primary"
                      checked={formData.isEnabled}
                      onChange={handleChange}
                    />
                  }
                  label="Active Account Status"
                  sx={{ mt: 1.5 }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  name="username"
                  label="Login Username"
                  value={formData.username}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="password"
                  name="password"
                  label="Password (leave blank to auto-generate)"
                  value={formData.password}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid #f0f0f0' }}>
            <Button onClick={handleCloseAdd} color="inherit" disabled={addLoading}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              color="primary" 
              disabled={addLoading}
              sx={{ fontWeight: 'bold' }}
            >
              {addLoading ? <CircularProgress size={20} /> : 'Save Profile'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}
