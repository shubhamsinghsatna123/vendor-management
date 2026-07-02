import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import resumeService from '../../services/resumeService';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MergeTypeIcon from '@mui/icons-material/MergeType';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DownloadIcon from '@mui/icons-material/Download';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import SearchIcon from '@mui/icons-material/Search';
import TextField from '@mui/material/TextField';
import Drawer from '@mui/material/Drawer';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';

export default function DuplicateList() {
  // State
  const [duplicates, setDuplicates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Table paging and search
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals & Drawers state
  const [selectedSub, setSelectedSub] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mergeDialogOpen, setMergeDialogOpen] = useState(false);
  const [ignoreDialogOpen, setIgnoreDialogOpen] = useState(false);
  
  // Notification toast
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchDuplicates = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/api/reports/duplicates');
      if (res.data && res.data.success) {
        setDuplicates(res.data.data);
      } else {
        throw new Error('Failed to retrieve duplicates report.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to query duplicate matching pipeline logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDuplicates();
  }, []);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDrawer = (sub) => {
    setSelectedSub(sub);
    setDrawerOpen(true);
  };

  const handleAction = (type, sub) => {
    setSelectedSub(sub);
    if (type === 'merge') {
      setMergeDialogOpen(true);
    } else {
      setIgnoreDialogOpen(true);
    }
  };

  const handleConfirmMerge = () => {
    setMergeDialogOpen(false);
    setToastMsg(`Merged profile data for candidate ${selectedSub.candidateName} successfully.`);
    setToastOpen(true);
    setDuplicates(duplicates.filter(d => d.submissionCode !== selectedSub.submissionCode));
  };

  const handleConfirmIgnore = () => {
    setIgnoreDialogOpen(false);
    setToastMsg(`Ignored duplicate warning flags for submission ${selectedSub.submissionCode}.`);
    setToastOpen(true);
    setDuplicates(duplicates.filter(d => d.submissionCode !== selectedSub.submissionCode));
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

  const filteredDuplicates = duplicates.filter(d => 
    d.candidateName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.vendorId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Box>
      {/* Page Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            Duplicate Profile Warnings
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Manage candidates flagged by candidate duplicate checks (Email, Phone, Name + Exp).
          </Typography>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Filter and Search Bar */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <SearchIcon color="action" />
        <TextField
          fullWidth
          variant="standard"
          placeholder="Filter warning matches by candidate, target job, or uploading vendor..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
          InputProps={{ disableUnderline: true }}
        />
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : filteredDuplicates.length === 0 ? (
        <Box py={8} textAlign="center" sx={{ color: 'text.secondary' }}>
          No duplicate warnings are pending review. Excellent profile integrity!
        </Box>
      ) : (
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'rgba(0, 0, 0, 0.02)' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Candidate Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Uploaded Vendor</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Duplicate Reason</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Target Job Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Upload Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDuplicates
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((sub) => (
                    <TableRow key={sub.submissionCode} hover>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1.25}>
                          <WarningAmberIcon color="error" sx={{ fontSize: 18 }} />
                          <Typography variant="body2" fontWeight={600}>
                            {sub.candidateName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{sub.vendorId}</TableCell>
                      <TableCell sx={{ color: 'error.main', fontSize: '0.825rem', fontWeight: 500 }}>
                        {sub.duplicateReason || 'Match identified (Email/Phone/Name)'}
                      </TableCell>
                      <TableCell>{sub.jobTitle}</TableCell>
                      <TableCell>{new Date(sub.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell align="right">
                        <Box display="flex" justifyContent="flex-end" gap={0.5}>
                          <Tooltip title="View Candidate Details">
                            <IconButton size="small" color="primary" onClick={() => handleOpenDrawer(sub)}>
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Download Resume">
                            <IconButton size="small" color="secondary" onClick={() => handleDownload(sub.resumeCode, sub.candidateName)}>
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Merge Profile Records">
                            <IconButton size="small" color="success" onClick={() => handleAction('merge', sub)}>
                              <MergeTypeIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Ignore Alert Flags">
                            <IconButton size="small" color="warning" onClick={() => handleAction('ignore', sub)}>
                              <CheckCircleIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredDuplicates.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}
          />
        </Paper>
      )}

      {/* Details Side-Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 500 },
            borderRadius: { xs: 0, sm: '16px 0 0 16px' },
            p: 3,
          },
        }}
      >
        {selectedSub && (
          <Box display="flex" flexDirection="column" height="100%">
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight={800}>Warning Specifications</Typography>
              <IconButton onClick={() => setDrawerOpen(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
            <Divider sx={{ mb: 3 }} />

            <Paper variant="outlined" sx={{ p: 2.5, mb: 4, borderRadius: 3, bgcolor: '#fff5f5', border: '1px solid #feb2b2' }}>
              <Box display="flex" alignItems="center" gap={2}>
                <WarningAmberIcon color="error" sx={{ fontSize: 30 }} />
                <Box>
                  <Typography variant="subtitle2" fontWeight={800} color="error.dark">Duplicate Candidate Alert</Typography>
                  <Typography variant="caption" color="error.dark">{selectedSub.duplicateReason}</Typography>
                </Box>
              </Box>
            </Paper>

            <Box sx={{ overflowY: 'auto', flexGrow: 1, pr: 0.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2 }}>
                Candidate Details
              </Typography>
              <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
                <PersonIcon color="action" fontSize="small" />
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">FULL NAME</Typography>
                  <Typography variant="body2" fontWeight={600}>{selectedSub.candidateName}</Typography>
                </Box>
              </Box>
              <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
                <EmailIcon color="action" fontSize="small" />
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">EMAIL ADDRESS</Typography>
                  <Typography variant="body2" fontWeight={600}>{selectedSub.candidateEmail}</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2 }}>
                Submission Metrics
              </Typography>
              <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
                <BusinessIcon color="action" fontSize="small" />
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">DUPLICATE SUBMITTING VENDOR</Typography>
                  <Typography variant="body2" fontWeight={600}>{selectedSub.vendorId}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Drawer>

      {/* Merge Confirmation Dialog */}
      <Dialog open={mergeDialogOpen} onClose={() => setMergeDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Merge Profiles</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to merge candidate profile records for <strong>{selectedSub?.candidateName}</strong>? This combines submit records under a unified candidate profile ID.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setMergeDialogOpen(false)} variant="outlined" color="secondary">Cancel</Button>
          <Button onClick={handleConfirmMerge} variant="contained" color="success">Merge Profile</Button>
        </DialogActions>
      </Dialog>

      {/* Ignore Confirmation Dialog */}
      <Dialog open={ignoreDialogOpen} onClose={() => setIgnoreDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Ignore Duplicate Alert</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to ignore this duplicate warning? This will allow the candidate submission for <strong>{selectedSub?.candidateName}</strong> to proceed as normal.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setIgnoreDialogOpen(false)} variant="outlined" color="secondary">Cancel</Button>
          <Button onClick={handleConfirmIgnore} variant="contained" color="primary">Proceed</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar notification */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        message={toastMsg}
      />
    </Box>
  );
}
