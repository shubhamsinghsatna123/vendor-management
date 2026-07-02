import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, Typography, Box, Chip, Divider } from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import PersonIcon from '@mui/icons-material/Person';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import InfoIcon from '@mui/icons-material/Info';

const VendorDetails = ({ open, onClose, vendor }) => {
  if (!vendor) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const DetailField = ({ label, value, icon }) => (
    <Box display="flex" alignItems="flex-start" mb={2}>
      {icon && <Box sx={{ mr: 1.5, mt: 0.2, color: 'primary.main' }}>{icon}</Box>}
      <Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontWeight: 500 }}>
          {label.toUpperCase()}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 500, wordBreak: 'break-word' }}>
          {value || 'N/A'}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { background: 'rgba(30, 41, 59, 0.9)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', borderRadius: 3 } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <BusinessIcon sx={{ color: 'primary.main', fontSize: 30 }} />
          <Box>
            <Typography variant="h6" fontWeight="bold">{vendor.companyName}</Typography>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 'bold' }}>{vendor.vendorCode}</Typography>
          </Box>
        </Box>
        <Box display="flex" gap={1}>
          <Chip label={vendor.status} color={vendor.status === 'ACTIVE' ? 'success' : 'default'} size="small" sx={{ fontWeight: 'bold' }} />
          <Chip label={vendor.isActive ? 'Active' : 'Inactive'} color={vendor.isActive ? 'primary' : 'error'} size="small" sx={{ fontWeight: 'bold' }} />
        </Box>
      </DialogTitle>
      
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      <DialogContent sx={{ py: 3 }}>
        <Grid container spacing={3}>
          {/* General Information */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary.main" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <InfoIcon fontSize="small" /> General Information
            </Typography>
            <DetailField label="Vendor Name" value={vendor.vendorName} icon={<PersonIcon fontSize="small" />} />
            <DetailField label="Contact Person" value={vendor.contactPerson} icon={<PersonIcon fontSize="small" />} />
            <DetailField label="Website" value={vendor.website} />
            <DetailField label="GST Number" value={vendor.gstNumber} />
            <DetailField label="PAN Number" value={vendor.panNumber} />
          </Grid>

          {/* Contact details */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary.main" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <ContactPhoneIcon fontSize="small" /> Contact Details
            </Typography>
            <DetailField label="Email Address" value={vendor.email} />
            <DetailField label="Phone" value={vendor.phone} />
            <DetailField label="Alternate Phone" value={vendor.alternatePhone} />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', my: 1 }} />
          </Grid>

          {/* Location details */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary.main" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <LocationOnIcon fontSize="small" /> Address Details
            </Typography>
            <DetailField label="Street Address" value={vendor.address} />
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <DetailField label="City" value={vendor.city} />
              </Grid>
              <Grid item xs={6}>
                <DetailField label="State" value={vendor.state} />
              </Grid>
              <Grid item xs={6}>
                <DetailField label="Country" value={vendor.country} />
              </Grid>
              <Grid item xs={6}>
                <DetailField label="Postal Code" value={vendor.postalCode} />
              </Grid>
            </Grid>
          </Grid>

          {/* Metadata */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary.main" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <InfoIcon fontSize="small" /> Audit Logs
            </Typography>
            <DetailField label="Created By" value={vendor.createdBy || 'System'} />
            <DetailField label="Created On" value={formatDate(vendor.createdDate)} />
            <DetailField label="Last Updated" value={formatDate(vendor.updatedDate)} />
          </Grid>
        </Grid>
      </DialogContent>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} variant="contained" color="primary" sx={{ px: 4 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VendorDetails;
