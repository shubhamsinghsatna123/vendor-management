import React, { useState, useEffect, useCallback } from 'react';
import API from '../../services/api';
import resumeService from '../../services/resumeService';
import { useAuth } from '../../context/AuthContext';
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
  TextField,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Drawer,
  Divider,
  Grid,
  Button,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BusinessIcon from '@mui/icons-material/Business';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

export default function CandidateList() {
  const { user } = useAuth();

  // State
  const [candidates, setCandidates] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Table state (Backend pagination & search)
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateSubmissions, setCandidateSubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get(user?.role === 'RECRUITER' ? '/api/candidates/my' : '/api/candidates', {
        params: {
          page,
          size: rowsPerPage,
          query: searchQuery.trim() || undefined,
        },
      });
      if (res.data && res.data.success) {
        setCandidates(res.data.data.content);
        setTotalElements(res.data.data.totalElements);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch candidate repository profiles.');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchQuery, user?.role]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  // Pagination
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Profile Drawer
  const handleOpenDrawer = async (candidate) => {
    setSelectedCandidate(candidate);
    setDrawerOpen(true);
    setCandidateSubmissions([]);
    setSubmissionsLoading(true);
    try {
      const res = await API.get(`/api/candidates/${candidate.id}/submissions`);
      if (res.data && res.data.success) {
        setCandidateSubmissions(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load candidate submissions history:', err);
    } finally {
      setSubmissionsLoading(false);
    }
  };

  const handleDownload = async (code, filename) => {
    try {
      const blob = await resumeService.downloadResume(code);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename || `resume_${code}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Could not download resume: ' + err.message);
    }
  };

  return (
    <Box>
      {/* Page Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            Candidate Pool
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Consolidated profiles extracted from FastAPI parser across all vendors.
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
          placeholder="Search candidates by name, email, or profile details..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
          InputProps={{ disableUnderline: true }}
        />
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : candidates.length === 0 ? (
        <Box py={8} textAlign="center" sx={{ color: 'text.secondary' }}>
          No candidates found in the pool.
        </Box>
      ) : (
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'rgba(0, 0, 0, 0.02)' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Candidate Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email Address</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Phone Number</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Designation</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Current Company</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {candidates.map((candidate) => (
                  <TableRow key={candidate.id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: '0.85rem' }}>
                          {candidate.name.substring(0, 2).toUpperCase()}
                        </Avatar>
                        <Typography variant="body2" fontWeight={600}>
                          {candidate.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{candidate.email}</TableCell>
                    <TableCell>{candidate.phone}</TableCell>
                    <TableCell>{candidate.designation || 'N/A'}</TableCell>
                    <TableCell>{candidate.currentCompany || 'N/A'}</TableCell>
                    <TableCell align="right">
                      <Box display="flex" justifyContent="flex-end" gap={0.5}>
                        <Tooltip title="View Profile Drawer">
                          <IconButton size="small" color="primary" onClick={() => handleOpenDrawer(candidate)}>
                            <VisibilityIcon fontSize="small" />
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
            count={totalElements}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}
          />
        </Paper>
      )}

      {/* Slide-out Profile Drawer */}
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
        {selectedCandidate && (
          <Box display="flex" flexDirection="column" height="100%">
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight={800}>Candidate Profile</Typography>
              <IconButton onClick={() => setDrawerOpen(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Overview Card */}
            <Paper variant="outlined" sx={{ p: 2.5, mb: 4, borderRadius: 3, bgcolor: '#f8fafc' }}>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: '1.25rem', fontWeight: 'bold' }}>
                  <PersonIcon />
                </Avatar>
                <Box flexGrow={1}>
                  <Typography variant="subtitle1" fontWeight={800}>{selectedCandidate.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{selectedCandidate.email}</Typography>
                </Box>
              </Box>
            </Paper>

            {/* Details body */}
            <Box sx={{ overflowY: 'auto', flexGrow: 1, pr: 0.5 }}>
              
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2 }}>
                Submission Requisitions
              </Typography>
              
              {submissionsLoading ? (
                <Box display="flex" justifyContent="center" py={2}>
                  <CircularProgress size={24} />
                </Box>
              ) : candidateSubmissions.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  No job submissions found for this candidate.
                </Typography>
              ) : (
                <List disablePadding sx={{ mb: 3 }}>
                  {candidateSubmissions.map((sub, i) => (
                    <Paper key={i} variant="outlined" sx={{ p: 1.5, mb: 1.5, borderRadius: 2 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                          <Typography variant="body2" fontWeight={700}>{sub.jobTitle || 'Job Requisition'}</Typography>
                          <Typography variant="caption" color="primary.main" fontWeight={600}>{sub.jobCode || sub.jobId}</Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={sub.status}
                          color={sub.status === 'SUBMITTED' ? 'success' : sub.status === 'DUPLICATE' ? 'error' : 'default'}
                          sx={{ fontSize: '0.7rem', fontWeight: 'bold', borderRadius: 1 }}
                        />
                      </Box>
                      {sub.duplicateReason && (
                        <Box display="flex" alignItems="center" gap={0.5} mt={1} sx={{ color: 'error.main' }}>
                          <WarningAmberIcon sx={{ fontSize: 14 }} />
                          <Typography variant="caption" sx={{ fontWeight: 500 }}>{sub.duplicateReason}</Typography>
                        </Box>
                      )}
                      
                      <Box display="flex" justifyContent="flex-end" mt={1}>
                        <Button 
                          size="small" 
                          variant="outlined" 
                          startIcon={<DownloadIcon />} 
                          onClick={() => handleDownload(sub.resumeCode, `resume_${selectedCandidate.name}.pdf`)}
                        >
                          Download Resume
                        </Button>
                      </Box>
                    </Paper>
                  ))}
                </List>
              )}

              <Divider sx={{ my: 3 }} />

              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 2 }}>
                Contact & General Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                    <EmailIcon color="action" fontSize="small" />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">EMAIL ADDRESS</Typography>
                      <Typography variant="body2" fontWeight={600}>{selectedCandidate.email}</Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                    <PhoneIcon color="action" fontSize="small" />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">PHONE NUMBER</Typography>
                      <Typography variant="body2" fontWeight={600}>{selectedCandidate.phone}</Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                    <BusinessIcon color="action" fontSize="small" />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">CURRENT COMPANY</Typography>
                      <Typography variant="body2" fontWeight={600}>{selectedCandidate.currentCompany || 'N/A'}</Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                    <PersonIcon color="action" fontSize="small" />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">DESIGNATION</Typography>
                      <Typography variant="body2" fontWeight={600}>{selectedCandidate.designation || 'N/A'}</Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              {selectedCandidate.summary && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1.5 }}>
                    Parsed Candidate Summary
                  </Typography>
                  <Typography variant="body2" sx={{ bgcolor: 'rgba(0,0,0,0.02)', p: 2, borderRadius: 2, fontStyle: 'italic' }}>
                    {selectedCandidate.summary}
                  </Typography>
                </>
              )}

              {selectedCandidate.primarySkills && selectedCandidate.primarySkills.length > 0 && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1.5 }}>
                    Skills Inventory
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {selectedCandidate.primarySkills.map(skill => (
                      <Chip key={skill} label={skill} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                    ))}
                  </Box>
                </>
              )}

              {selectedCandidate.education && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1.5 }}>
                    Education History
                  </Typography>
                  <Typography variant="body2">
                    {selectedCandidate.education}
                  </Typography>
                </>
              )}
            </Box>
          </Box>
        )}
      </Drawer>
    </Box>
  );
}
