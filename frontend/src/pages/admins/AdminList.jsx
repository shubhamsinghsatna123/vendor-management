import React, { useState, useEffect } from 'react';
import { 
  Container, Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Dialog, DialogTitle, DialogContent, DialogActions, TextField, 
  Grid, Alert, CircularProgress, MenuItem, Switch, FormControlLabel, Chip, Card, CardContent,
  Tabs, Tab
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GroupIcon from '@mui/icons-material/Group';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DEPARTMENTS = ['Executive Office', 'System Operations', 'IT Support', 'Security & Compliance', 'Finance'];
const DESIGNATIONS = ['System Administrator', 'Operations Manager', 'Compliance Officer', 'IT Manager', 'VMS Director'];

const TAB_ROLES = ['ADMIN', 'CLIENT_ADMIN', 'VENDOR_ADMIN'];

export default function AdminList() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  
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
    department: 'System Operations',
    designation: 'System Administrator',
    manager: '',
    username: '',
    password: '',
    role: '',
    organizationId: '',
    isEnabled: true
  });

  const fetchAdmins = async () => {
    setLoading(true);
    setError('');
    const targetRole = TAB_ROLES[activeTab];
    try {
      const res = await API.get(`/api/users?role=${targetRole}`);
      setAdmins(res.data || []);
    } catch (err) {
      console.error(err);
      setError(`Failed to fetch ${targetRole.replace('_', ' ')} list. Verify you have appropriate access privileges.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, [activeTab]);

  const handleOpenAdd = () => {
    setAddError('');
    setSuccessMsg('');
    // Determine default role based on current user role
    const defaultRole = user?.role === 'SUPER_ADMIN' ? 'ADMIN' : 'CLIENT_ADMIN';
    setFormData({
      employeeId: '',
      firstName: '',
      lastName: '',
      email: '',
      mobileNumber: '',
      department: 'System Operations',
      designation: 'System Administrator',
      manager: '',
      username: '',
      password: '',
      role: defaultRole,
      organizationId: '',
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
        role: formData.role,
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
        isEnabled: formData.isEnabled,
        organizationId: ['CLIENT_ADMIN', 'VENDOR_ADMIN', 'RECRUITER'].includes(formData.role) ? formData.organizationId : null
      };

      await API.post('/api/auth/users', payload);
      setSuccessMsg(`${formData.role.replace('_', ' ')} ${formData.firstName} provisioned successfully! Credentials logged/sent.`);
      fetchAdmins();
      setTimeout(() => {
        setOpenAdd(false);
      }, 2500);
    } catch (err) {
      setAddError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to create account profile. Check inputs.');
    } finally {
      setAddLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Roles the logged-in user can create
  const getCreatableRoles = () => {
    if (user?.role === 'SUPER_ADMIN') {
      return ['ADMIN', 'CLIENT_ADMIN', 'VENDOR_ADMIN', 'RECRUITER'];
    } else if (user?.role === 'ADMIN') {
      return ['CLIENT_ADMIN', 'VENDOR_ADMIN', 'RECRUITER'];
    }
    return [];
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
                  Administrative Directories
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Manage platform, client, and vendor administrative records, provisioning, and status permissions.
                </Typography>
              </Box>
            </Box>
            {(user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') && (
              <Button
                variant="contained"
                startIcon={<PersonAddIcon />}
                onClick={handleOpenAdd}
                sx={{ fontWeight: 'bold' }}
              >
                Add Account
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="admin directory tabs">
          <Tab label="Enterprise Admins" />
          <Tab label="Client Admins" />
          <Tab label="Vendor Admins" />
        </Tabs>
      </Box>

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
                {activeTab !== 0 && <TableCell sx={{ fontWeight: 'bold' }}>Org ID</TableCell>}
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {admins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={activeTab !== 0 ? 8 : 7} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" color="text.secondary">
                      No {TAB_ROLES[activeTab].replace('_', ' ').toLowerCase()}s currently registered in the database.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                admins.map((adm) => (
                  <TableRow key={adm.id} hover>
                    <TableCell>{adm.employeeId || 'N/A'}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {adm.firstName ? `${adm.firstName} ${adm.lastName || ''}` : adm.username}
                    </TableCell>
                    <TableCell>{adm.email}</TableCell>
                    <TableCell>{adm.department || 'N/A'}</TableCell>
                    <TableCell>{adm.designation || 'N/A'}</TableCell>
                    <TableCell>{adm.manager || 'N/A'}</TableCell>
                    {activeTab !== 0 && <TableCell>{adm.organizationId || 'N/A'}</TableCell>}
                    <TableCell>
                      <Chip 
                        label={adm.isEnabled ? 'Active' : 'Inactive'} 
                        color={adm.isEnabled ? 'success' : 'default'} 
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

      {/* Add Admin Dialog */}
      <Dialog open={openAdd} onClose={handleCloseAdd} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          Add New Directory Account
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
                  placeholder="e.g. ADM-102"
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
                  placeholder="e.g. Director Operations"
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

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  required
                  name="username"
                  label="Login Username"
                  value={formData.username}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  required
                  name="role"
                  label="Account Role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  {getCreatableRoles().map(r => (
                    <MenuItem key={r} value={r}>
                      {r.replace('_', ' ')}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                {['CLIENT_ADMIN', 'VENDOR_ADMIN', 'RECRUITER'].includes(formData.role) ? (
                  <TextField
                    fullWidth
                    required
                    name="organizationId"
                    label="Organization ID"
                    placeholder="e.g. client-org-a"
                    value={formData.organizationId}
                    onChange={handleChange}
                  />
                ) : (
                  <TextField
                    fullWidth
                    disabled
                    name="organizationId"
                    label="Organization ID"
                    placeholder="Not required"
                    value=""
                  />
                )}
              </Grid>
              <Grid item xs={12}>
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
