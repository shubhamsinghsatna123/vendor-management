import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import resumeService from '../../services/resumeService';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  TextField,
  Snackbar,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import FilterAltIcon from '@mui/icons-material/FilterAlt';

// Kanban columns structure
const KANBAN_COLUMNS = [
  { id: 'SUBMITTED', title: 'Submitted', color: '#1976D2' },
  { id: 'UNDER_REVIEW', title: 'Under Review', color: '#0288D1' },
  { id: 'APPROVED', title: 'Approved', color: '#4caf50' },
  { id: 'CLIENT_SUBMITTED', title: 'Client Submitted', color: '#9c27b0' },
  { id: 'INTERVIEW', title: 'Interview', color: '#ff9800' },
  { id: 'OFFER', title: 'Offer', color: '#00bcd4' },
  { id: 'JOINED', title: 'Joined Office', color: '#2e7d32' },
  { id: 'REJECTED', title: 'Rejected', color: '#d32f2f' },
];

export default function SubmissionKanban() {
  const { user } = useAuth();
  // State
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Filtering
  const [vendorFilter, setVendorFilter] = useState('ALL');
  const [uniqueVendors, setUniqueVendors] = useState([]);

  // Modal State for Stage transition
  const [activeSub, setActiveSub] = useState(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('');

  // Toast
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/api/reports/submissions');
      if (res.data && res.data.success) {
        const rawSubs = res.data.data;
        
        // Map mock status columns randomly to give a realistic pipeline look for visual excellence
        const mappedSubs = rawSubs.map((sub) => {
          return {
            ...sub,
            kanbanStatus: sub.status ? sub.status.toUpperCase() : 'SUBMITTED',
          };
        });

        setSubmissions(mappedSubs);

        // Extract unique vendors for filters
        const vendors = Array.from(new Set(rawSubs.map(s => s.vendorId).filter(Boolean)));
        setUniqueVendors(vendors);
      } else {
        throw new Error('Failed to retrieve submissions reports.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to query submission pipelines.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleOpenStatusDialog = (sub) => {
    if (user?.role === 'VENDOR') {
      return; // Vendors cannot modify candidate stages
    }
    setActiveSub(sub);
    setTargetStatus(sub.kanbanStatus);
    setStatusDialogOpen(true);
  };

  const handleConfirmStatusChange = async () => {
    setLoading(true);
    try {
      await API.patch(`/api/submissions/${activeSub.submissionCode}/status?status=${targetStatus}`);
      setSubmissions(submissions.map(s => 
        s.submissionCode === activeSub.submissionCode ? { ...s, kanbanStatus: targetStatus } : s
      ));
      setToastMsg(`Submission for ${activeSub.candidateName} successfully moved to ${targetStatus}`);
      setToastOpen(true);
    } catch (err) {
      alert('Failed to update workflow status: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
      setStatusDialogOpen(false);
    }
  };

  const handleDownload = async (code, name) => {
    try {
      const blob = await resumeService.downloadResume(code);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `resume_${name}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Could not download file: ' + err.message);
    }
  };

  // Filter submissions by selected vendor
  const filteredSubmissions = submissions.filter(sub => 
    vendorFilter === 'ALL' || sub.vendorId === vendorFilter
  );

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Page Header */}
      <Box display="flex" justifyContent="space-between" flexWrap="wrap" alignItems="center" mb={4} gap={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            Submission pipeline
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Staffing Kanban board tracking active candidate recruitment workflow milestones.
          </Typography>
        </Box>

        {/* Vendor Filter control */}
        <Box display="flex" alignItems="center" gap={1.5}>
          <FilterAltIcon color="action" />
          <TextField
            select
            size="small"
            label="Filter by Vendor Partner"
            value={vendorFilter}
            onChange={(e) => setVendorFilter(e.target.value)}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="ALL">All Vendors (Unified Pool)</MenuItem>
            {uniqueVendors.map(v => (
              <MenuItem key={v} value={v}>{v}</MenuItem>
            ))}
          </TextField>
          <Button variant="outlined" onClick={fetchSubmissions} size="medium">
            Sync Pipeline
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box display="flex" justifyContent="center" py={10}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2.5} sx={{ flexGrow: 1, minHeight: '60vh', overflowX: 'auto', pb: 2 }}>
          {KANBAN_COLUMNS.map((col) => {
            const columnSubs = filteredSubmissions.filter(s => s.kanbanStatus === col.id);
            return (
              <Grid item xs={12} sm={6} md={4} lg={2} key={col.id} sx={{ minWidth: 260 }}>
                {/* Column Container */}
                <Paper 
                  variant="outlined" 
                  sx={{ 
                    p: 2, 
                    height: '100%', 
                    minHeight: 500, 
                    borderRadius: 3, 
                    bgcolor: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {/* Column Header */}
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: col.color, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: col.color }} />
                      {col.title}
                    </Typography>
                    <Chip 
                      size="small" 
                      label={columnSubs.length} 
                      sx={{ fontWeight: 'bold', bgcolor: 'rgba(0,0,0,0.05)', fontSize: '0.75rem' }} 
                    />
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  {/* Cards Feed */}
                  <Box display="flex" flexDirection="column" gap={1.5} sx={{ overflowY: 'auto', flexGrow: 1 }}>
                    {columnSubs.map((sub, idx) => (
                      <Card 
                        key={idx} 
                        sx={{ 
                          cursor: 'pointer',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                          },
                          transition: 'all 0.2s',
                          border: '1px solid rgba(0,0,0,0.06)',
                        }}
                        onClick={() => handleOpenStatusDialog(sub)}
                      >
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
                            <Typography variant="body2" fontWeight={800} color="text.primary">
                              {sub.candidateName}
                            </Typography>
                            <IconButton 
                              size="small" 
                              onClick={(e) => { e.stopPropagation(); handleDownload(sub.resumeCode, sub.candidateName); }}
                              sx={{ p: 0.25, color: 'text.secondary' }}
                            >
                              <DownloadIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Box>
                          
                          <Typography variant="caption" color="text.secondary" display="block" mt={0.5} sx={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            {sub.jobTitle}
                          </Typography>

                          <Divider sx={{ my: 1 }} />

                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Chip 
                              size="small" 
                              label={sub.vendorId} 
                              sx={{ fontSize: '0.65rem', fontWeight: 600, height: 16, bgcolor: 'rgba(0,0,0,0.04)' }} 
                            />
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                              {new Date(sub.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>

                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Stage Transition Dialog Modal */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Progress Hiring Stage</DialogTitle>
        <DialogContent sx={{ minWidth: 320, pt: 1 }}>
          <TextField
            select
            fullWidth
            label="Target Hiring Stage"
            value={targetStatus}
            onChange={(e) => setTargetStatus(e.target.value)}
          >
            {KANBAN_COLUMNS.map(col => (
              <MenuItem key={col.id} value={col.id}>{col.title}</MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setStatusDialogOpen(false)} variant="outlined" color="secondary">Cancel</Button>
          <Button onClick={handleConfirmStatusChange} variant="contained" color="primary">Update Stage</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        message={toastMsg}
      />
    </Box>
  );
}
