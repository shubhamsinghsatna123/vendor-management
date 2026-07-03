import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Button,
  IconButton,
  Chip,
  Tooltip,
  Alert,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Grid,
  Card,
  CardContent,
  Divider,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import vendorService from '../../services/vendorService';
import VendorDetailsDrawer from './VendorDetailsDrawer';
import VendorForm from './VendorForm';

// Icons
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import BusinessIcon from '@mui/icons-material/Business';
import DownloadIcon from '@mui/icons-material/Download';
import KeyIcon from '@mui/icons-material/Key';

export default function VendorList() {
  const { user } = useAuth();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'RECRUITER';

  // Vendor Role state
  const [ownVendor, setOwnVendor] = useState(null);
  const [ownVendorError, setOwnVendorError] = useState('');

  // Admin Role states
  const [vendors, setVendors] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [apiError, setApiError] = useState('');

  // Dialog & Drawer states
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Fetch Vendor List (Admin)
  const fetchVendors = useCallback(async () => {
    try {
      setApiError('');
      let data;
      if (searchQuery.trim()) {
        data = await vendorService.searchVendors(searchQuery, page, rowsPerPage);
      } else {
        data = await vendorService.getVendors(page, rowsPerPage);
      }
      if (data?.success) {
        setVendors(data.data.content);
        setTotalElements(data.data.totalElements);
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to fetch vendor list.');
    }
  }, [page, rowsPerPage, searchQuery]);

  // Fetch Single Vendor Profile (Vendor Role)
  const fetchOwnProfile = useCallback(async () => {
    try {
      setOwnVendorError('');
      const data = await vendorService.getVendors(0, 1);
      if (data?.success) {
        const res = await vendorService.searchVendors(user.email, 0, 5);
        if (res.success && res.data.content.length > 0) {
          setOwnVendor(res.data.content[0]);
        } else {
          setOwnVendorError('Your vendor profile was not found. Please contact the administrator.');
        }
      }
    } catch (err) {
      setOwnVendorError(err.response?.data?.message || 'Failed to fetch your vendor profile.');
    }
  }, [user]);

  useEffect(() => {
    if (isStaff) {
      fetchVendors();
    } else {
      fetchOwnProfile();
    }
  }, [isStaff, fetchVendors, fetchOwnProfile]);

  // Pagination Handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(0);
  };

  // Status Toggles
  const handleToggleStatus = async (vendor) => {
    try {
      setApiError('');
      const toggleFunc = vendor.isActive ? vendorService.deactivateVendor : vendorService.activateVendor;
      const res = await toggleFunc(vendor.id);
      if (res.success) {
        fetchVendors();
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to modify status.');
    }
  };

  // Details View Drawer triggers
  const handleOpenDetails = (vendor) => {
    setSelectedVendor(vendor);
    setDetailsOpen(true);
  };

  // Create & Edit triggers
  const handleOpenForm = (vendor = null) => {
    setSelectedVendor(vendor);
    setFormOpen(true);
  };

  const handleSaveVendor = async (formData) => {
    if (selectedVendor) {
      await vendorService.updateVendor(selectedVendor.id, formData);
    } else {
      await vendorService.createVendor(formData);
    }
    if (isStaff) {
      fetchVendors();
    } else {
      fetchOwnProfile();
    }
  };

  // Delete flow handlers
  const handleOpenDeleteDialog = (vendor) => {
    setSelectedVendor(vendor);
    setDeleteDialogOpen(true);
  };

  const handleResetPassword = async (vendor) => {
    try {
      setApiError('');
      const API = (await import('../../services/api')).default;
      const res = await API.post('/api/auth/forgot-password', { email: vendor.email });
      alert(`A password reset link was successfully dispatched to ${vendor.email}.`);
    } catch (err) {
      alert('Failed to reset vendor password: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedVendor) return;
    try {
      setApiError('');
      const res = await vendorService.deleteVendor(selectedVendor.id);
      if (res.success) {
        setPage(0);
        fetchVendors();
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to delete vendor.');
    } finally {
      setDeleteDialogOpen(false);
      setSelectedVendor(null);
    }
  };

  // Export to CSV helper
  const handleExportCSV = () => {
    if (vendors.length === 0) return;
    const headers = 'Vendor Code,Company Name,Vendor Owner,Email,Phone,Status,Active\n';
    const rows = vendors.map(v => 
      `"${v.vendorCode}","${v.companyName}","${v.vendorName}","${v.email}","${v.phone}","${v.status}","${v.isActive ? 'Active' : 'Inactive'}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'vendors_export.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // 1. RENDER VENDOR PORTAL VIEW (For Role VENDOR)
  if (!isStaff) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h4" fontWeight={800} mb={3}>
          Vendor Profile
        </Typography>
        {ownVendorError && <Alert severity="error" sx={{ mb: 3 }}>{ownVendorError}</Alert>}
        
        {ownVendor ? (
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifycontent="space-between" alignItems="center" mb={3}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                    <BusinessIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" fontWeight="bold">{ownVendor.companyName}</Typography>
                    <Typography variant="caption" color="primary.main" fontWeight="bold">{ownVendor.vendorCode}</Typography>
                  </Box>
                </Box>
                <Button variant="outlined" startIcon={<EditIcon />} onClick={() => handleOpenForm(ownVendor)}>
                  Edit Profile
                </Button>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">OWNER NAME</Typography>
                  <Typography variant="body1" fontWeight={600}>{ownVendor.vendorName}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">CONTACT PERSON</Typography>
                  <Typography variant="body1" fontWeight={600}>{ownVendor.contactPerson || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">BUSINESS EMAIL</Typography>
                  <Typography variant="body1" fontWeight={600}>{ownVendor.email}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">PHONE NUMBER</Typography>
                  <Typography variant="body1" fontWeight={600}>{ownVendor.phone}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">GSTIN NUMBER</Typography>
                  <Typography variant="body1" fontWeight={600}>{ownVendor.gstNumber || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">PAN NUMBER</Typography>
                  <Typography variant="body1" fontWeight={600}>{ownVendor.panNumber || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary">ADDRESS</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {ownVendor.address ? `${ownVendor.address}, ${ownVendor.city}, ${ownVendor.state} - ${ownVendor.postalCode}` : 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        ) : (
          <Box py={4} textAlign="center">
            <CircularProgress />
          </Box>
        )}

        <VendorForm open={formOpen} onClose={() => setFormOpen(false)} vendor={ownVendor} onSave={handleSaveVendor} />
      </Container>
    );
  }

  // 2. RENDER ADMIN DATAGRID VIEW (For Role ADMIN/RECRUITER)
  return (
    <Box>
      {/* Page Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            Vendor Directory
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            View and manage onboarding supplier profiles and status records.
          </Typography>
        </Box>
        <Box display="flex" gap={1.5}>
          <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportCSV} disabled={vendors.length === 0}>
            Export CSV
          </Button>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => handleOpenForm(null)}>
            Register Vendor
          </Button>
        </Box>
      </Box>

      {apiError && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{apiError}</Alert>}

      {/* Search Filter Bar */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <SearchIcon color="action" />
        <TextField
          fullWidth
          variant="standard"
          placeholder="Search vendors by Code, Name, Email, or Company details..."
          value={searchQuery}
          onChange={handleSearchChange}
          InputProps={{ disableUnderline: true }}
        />
      </Paper>

      {/* Main Table */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'rgba(0, 0, 0, 0.02)' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Code</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Company Name</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Vendor Owner</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">Active Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vendors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    No registered vendors matched your filters.
                  </TableCell>
                </TableRow>
              ) : (
                vendors.map((vendor) => (
                  <TableRow key={vendor.id} hover>
                    <TableCell><strong>{vendor.vendorCode}</strong></TableCell>
                    <TableCell>{vendor.companyName}</TableCell>
                    <TableCell>{vendor.vendorName}</TableCell>
                    <TableCell>{vendor.email}</TableCell>
                    <TableCell>{vendor.phone}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={vendor.status}
                        color={vendor.status === 'ACTIVE' ? 'success' : 'default'}
                        sx={{ fontWeight: 'bold', borderRadius: 1.5, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title={vendor.isActive ? 'Deactivate Vendor' : 'Activate Vendor'}>
                        <IconButton color={vendor.isActive ? 'primary' : 'default'} onClick={() => handleToggleStatus(vendor)}>
                          {vendor.isActive ? <ToggleOnIcon fontSize="large" /> : <ToggleOffIcon fontSize="large" />}
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" justifyContent="flex-end" gap={0.5}>
                        <Tooltip title="View Profile Drawer">
                          <IconButton size="small" color="primary" onClick={() => handleOpenDetails(vendor)}>
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Modify Details">
                          <IconButton size="small" color="secondary" onClick={() => handleOpenForm(vendor)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Reset Password">
                          <IconButton size="small" color="warning" onClick={() => handleResetPassword(vendor)}>
                            <KeyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Account">
                          <IconButton size="small" color="error" onClick={() => handleOpenDeleteDialog(vendor)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalElements}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}
        />
      </Paper>

      {/* Form Dialog Modal */}
      <VendorForm open={formOpen} onClose={() => setFormOpen(false)} vendor={selectedVendor} onSave={handleSaveVendor} />

      {/* Details Side-Drawer */}
      <VendorDetailsDrawer open={detailsOpen} onClose={() => setDetailsOpen(false)} vendor={selectedVendor} />

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Delete Vendor Account</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete the vendor profile for <strong>{selectedVendor?.companyName}</strong>? This action will destroy all linked data records and cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} variant="outlined" color="secondary">Cancel</Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
