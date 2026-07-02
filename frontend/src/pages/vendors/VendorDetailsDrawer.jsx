import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Grid,
  Chip,
  Avatar,
  Paper,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import BusinessIcon from '@mui/icons-material/Business';
import PersonIcon from '@mui/icons-material/Person';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import InfoIcon from '@mui/icons-material/Info';

export default function VendorDetailsDrawer({ open, onClose, vendor }) {
  if (!vendor) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const InfoRow = ({ label, value, icon }) => (
    <Box display="flex" alignItems="flex-start" mb={2.5}>
      {icon && <Box sx={{ mr: 2, mt: 0.2, color: 'primary.main' }}>{icon}</Box>}
      <Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.25 }}>
          {value || 'N/A'}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 480 },
          borderRadius: { xs: 0, sm: '16px 0 0 16px' },
          p: 3,
        },
      }}
    >
      {/* Drawer Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6" fontWeight={800}>
          Vendor Details
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Profile Overview Card */}
      <Paper variant="outlined" sx={{ p: 2.5, mb: 4, borderRadius: 3, bgcolor: '#f8fafc' }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: '1.25rem', fontWeight: 'bold' }}>
            <BusinessIcon />
          </Avatar>
          <Box flexGrow={1}>
            <Typography variant="subtitle1" fontWeight={800} color="text.primary">
              {vendor.companyName}
            </Typography>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
              {vendor.vendorCode}
            </Typography>
          </Box>
          <Box display="flex" flexDirection="column" gap={0.5} alignItems="flex-end">
            <Chip 
              size="small" 
              label={vendor.status} 
              color={vendor.status === 'ACTIVE' ? 'success' : 'default'} 
              sx={{ fontWeight: 'bold', fontSize: '0.75rem', borderRadius: 1 }} 
            />
            <Chip 
              size="small" 
              label={vendor.isActive ? 'Active' : 'Inactive'} 
              color={vendor.isActive ? 'primary' : 'error'} 
              variant="outlined"
              sx={{ fontWeight: 'bold', fontSize: '0.75rem', borderRadius: 1 }} 
            />
          </Box>
        </Box>
      </Paper>

      {/* Information Sections */}
      <Box sx={{ overflowY: 'auto', flexGrow: 1, pr: 0.5 }}>
        
        {/* General Info */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <InfoIcon fontSize="small" /> General Specifications
        </Typography>
        <Grid container spacing={1}>
          <Grid item xs={12}>
            <InfoRow label="Vendor Name" value={vendor.vendorName} icon={<PersonIcon fontSize="small" />} />
          </Grid>
          <Grid item xs={12}>
            <InfoRow label="Contact Person" value={vendor.contactPerson} icon={<PersonIcon fontSize="small" />} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="GST Number" value={vendor.gstNumber} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="PAN Number" value={vendor.panNumber} />
          </Grid>
          <Grid item xs={12}>
            <InfoRow label="Website" value={vendor.website} />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Contact Info */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <ContactMailIcon fontSize="small" /> Contact Information
        </Typography>
        <Grid container spacing={1}>
          <Grid item xs={12}>
            <InfoRow label="Email Address" value={vendor.email} icon={<ContactMailIcon fontSize="small" />} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="Phone Number" value={vendor.phone} icon={<PhoneIcon fontSize="small" />} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="Alternate Phone" value={vendor.alternatePhone} icon={<PhoneIcon fontSize="small" />} />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Address Info */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocationOnIcon fontSize="small" /> Location Address
        </Typography>
        <Grid container spacing={1}>
          <Grid item xs={12}>
            <InfoRow label="Street Address" value={vendor.address} icon={<LocationOnIcon fontSize="small" />} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="City" value={vendor.city} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="State" value={vendor.state} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="Country" value={vendor.country} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="Postal Code" value={vendor.postalCode} />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Timeline Log */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarTodayIcon fontSize="small" /> System Audit Timeline
        </Typography>
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <InfoRow label="Created Date" value={formatDate(vendor.createdDate)} />
          </Grid>
          <Grid item xs={6}>
            <InfoRow label="Modified Date" value={formatDate(vendor.lastModifiedDate)} />
          </Grid>
        </Grid>

      </Box>
    </Drawer>
  );
}
