import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import jobService from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  TextField,
  Paper,
  Alert,
  CircularProgress,
  Tooltip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import PublishIcon from '@mui/icons-material/Publish';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import CancelIcon from '@mui/icons-material/Cancel';
import DeleteIcon from '@mui/icons-material/Delete';
import JobForm from './JobForm';

export default function JobList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isRecruiter = user?.role === 'ADMIN' || user?.role === 'RECRUITER';

  // State
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Dialog State
  const [formOpen, setFormOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  // Close & Delete Dialog confirmations
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [targetJobCode, setTargetJobCode] = useState('');

  // Toast
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = user?.role === 'RECRUITER' ? await jobService.getMyJobs() : await jobService.getAllJobs();
      if (res && res.success) {
        setJobs(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch jobs list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [user?.role]);

  const handlePublish = async (jobCode) => {
    try {
      const res = await jobService.publishJob(jobCode);
      if (res && res.success) {
        setToastMsg(`Job requisition ${jobCode} has been published successfully.`);
        setToastOpen(true);
        fetchJobs();
      }
    } catch (err) {
      alert('Failed to publish job: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleOpenCloseConfirm = (jobCode) => {
    setTargetJobCode(jobCode);
    setConfirmCloseOpen(true);
  };

  const handleCloseJobConfirm = async () => {
    try {
      const res = await jobService.closeJob(targetJobCode);
      if (res && res.success) {
        setToastMsg(`Job requisition ${targetJobCode} is now CLOSED.`);
        setToastOpen(true);
        fetchJobs();
      }
    } catch (err) {
      alert('Failed to close job: ' + (err.response?.data?.message || err.message));
    } finally {
      setConfirmCloseOpen(false);
      setTargetJobCode('');
    }
  };

  const handleOpenDeleteConfirm = (jobCode) => {
    setTargetJobCode(jobCode);
    setConfirmDeleteOpen(true);
  };

  const handleDeleteJobConfirm = async () => {
    try {
      const res = await jobService.deleteJob(targetJobCode);
      if (res && res.success) {
        setToastMsg(`Job requisition ${targetJobCode} deleted successfully.`);
        setToastOpen(true);
        fetchJobs();
      }
    } catch (err) {
      alert('Failed to delete job: ' + (err.response?.data?.message || err.message));
    } finally {
      setConfirmDeleteOpen(false);
      setTargetJobCode('');
    }
  };

  const handleClone = async (job) => {
    // Basic cloning: open the form with pre-filled fields but clear ID/Code
    const cloneData = {
      jobTitle: job.jobTitle + ' (Copy)',
      experience: job.experience,
      employmentType: job.employmentType,
      location: job.location,
      budget: job.budget,
      clientName: job.clientName,
      priority: job.priority,
      primarySkills: job.primarySkills,
      secondarySkills: job.secondarySkills,
    };
    setSelectedJob(cloneData);
    setFormOpen(true);
  };

  // Filters & Search
  const filteredJobs = Array.isArray(jobs) ? jobs.filter((job) => {
    const titleMatch = job.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
    const codeMatch = job.jobCode?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
    const clientMatch = job.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
    
    const matchesSearch = titleMatch || codeMatch || clientMatch;
    const matchesStatus = statusFilter === 'ALL' || job.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) : [];

  const isVendor = user?.role === 'VENDOR';

  return (
    <Box>
      {/* Page Header */}
      <Box display="flex" justifyContent="space-between" flexWrap="wrap" alignItems="center" mb={4} gap={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            {isVendor ? 'Published Jobs' : 'Job Specifications'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {isVendor ? 'View active job listings and submit candidate resume profiles.' : 'Publish requisitions, manage drafts, and review linked candidate pipelines.'}
          </Typography>
        </Box>
        {isRecruiter && (
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => { setSelectedJob(null); setFormOpen(true); }}>
            Generate Requisition
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Filter and Search Bar */}
      <Paper sx={{ p: 2, mb: 4, borderRadius: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <Box display="flex" alignItems="center" gap={1.5} sx={{ flexGrow: 1, minWidth: 280 }}>
          <SearchIcon color="action" />
          <TextField
            fullWidth
            variant="standard"
            placeholder="Search by Code, Job Title, or Client Account..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{ disableUnderline: true }}
          />
        </Box>

        <Box display="flex" gap={1}>
          {['ALL', 'PUBLISHED', 'DRAFT', 'CLOSED'].map((status) => (
            <Button
              key={status}
              size="small"
              variant={statusFilter === status ? 'contained' : 'outlined'}
              color={statusFilter === status ? 'primary' : 'secondary'}
              onClick={() => setStatusFilter(status)}
              sx={{ borderRadius: 2 }}
            >
              {status}
            </Button>
          ))}
        </Box>
      </Paper>

      {/* Loading view */}
      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : filteredJobs.length === 0 ? (
        <Box py={8} textAlign="center" sx={{ color: 'text.secondary' }}>
          No requisitions matched your selected criteria.
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredJobs.map((job) => (
            <Grid item xs={12} sm={6} md={4} key={job.jobCode}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                
                {/* Ribbon Tag / Status Badge */}
                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ p: 2, pb: 0 }}>
                  <Chip
                    size="small"
                    label={job.jobCode}
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 'bold', fontSize: '0.75rem', borderRadius: 1 }}
                  />
                  <Box display="flex" gap={0.5}>
                    <Chip
                      size="small"
                      label={job.status}
                      color={job.status === 'PUBLISHED' ? 'success' : job.status === 'CLOSED' ? 'error' : 'default'}
                      sx={{ fontWeight: 'bold', fontSize: '0.75rem', borderRadius: 1 }}
                    />
                    <Chip
                      size="small"
                      label={job.priority}
                      color={job.priority === 'HIGH' ? 'error' : job.priority === 'MEDIUM' ? 'warning' : 'default'}
                      sx={{ fontWeight: 'bold', fontSize: '0.75rem', borderRadius: 1 }}
                    />
                  </Box>
                </Box>

                <CardContent sx={{ flexGrow: 1, pt: 2 }}>
                  <Typography variant="subtitle1" fontWeight={800} gutterBottom sx={{ lineHeight: 1.2 }}>
                    {job.jobTitle}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Client Account: <strong>{job.clientName || 'Confidential'}</strong>
                  </Typography>

                  <Divider sx={{ my: 1.5 }} />

                  <Grid container spacing={1.5} sx={{ mb: 2 }}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">LOCATION</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.location}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">EXPERIENCE</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.experience}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">EMPLOYMENT TYPE</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.employmentType}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">BUDGET RANGE</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.budget || 'N/A'}</Typography>
                    </Grid>
                  </Grid>

                  <Box display="flex" flexWrap="wrap" gap={0.5}>
                    {Array.isArray(job.primarySkills) && job.primarySkills.slice(0, 3).map((skill) => (
                      <Chip key={skill} label={skill} size="small" sx={{ fontSize: '0.7rem', borderRadius: 1 }} />
                    ))}
                    {Array.isArray(job.primarySkills) && job.primarySkills.length > 3 && (
                      <Chip label={`+${job.primarySkills.length - 3} more`} size="small" sx={{ fontSize: '0.7rem', borderRadius: 1 }} />
                    )}
                  </Box>
                </CardContent>

                <Divider />

                {/* Card Actions Footer */}
                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ p: 1.5, bg: 'background.default' }}>
                  <Box display="flex" gap={1}>
                    <Button 
                      size="small" 
                      startIcon={<VisibilityIcon />} 
                      onClick={() => navigate(`/jobs/${job.jobCode}`)}
                    >
                      View details
                    </Button>
                    {user?.role === 'VENDOR' && (
                      <Button 
                        size="small" 
                        color="success"
                        startIcon={<PublishIcon />}
                        onClick={() => navigate('/resumes/upload')}
                      >
                        Submit Resume
                      </Button>
                    )}
                  </Box>
                  <Box display="flex" gap={0.5}>
                    {isRecruiter && job.status === 'DRAFT' && (
                      <Tooltip title="Publish Requisition">
                        <IconButton size="small" color="success" onClick={() => handlePublish(job.jobCode)}>
                          <PublishIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {isRecruiter && job.status === 'PUBLISHED' && (
                      <Tooltip title="Close Requisition">
                        <IconButton size="small" color="warning" onClick={() => handleOpenCloseConfirm(job.jobCode)}>
                          <CancelIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {isRecruiter && (
                      <>
                        <Tooltip title="Clone Requisition">
                          <IconButton size="small" color="primary" onClick={() => handleClone(job)}>
                            <FileCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Modify Details">
                          <IconButton size="small" color="secondary" onClick={() => { setSelectedJob(job); setFormOpen(true); }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Requisition">
                          <IconButton size="small" color="error" onClick={() => handleOpenDeleteConfirm(job.jobCode)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Form Dialog Modal */}
      <JobForm open={formOpen} onClose={() => setFormOpen(false)} job={selectedJob} onSave={fetchJobs} />

      {/* Close Requisition Confirm */}
      <Dialog open={confirmCloseOpen} onClose={() => setConfirmCloseOpen(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Close Requisition</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to CLOSE the job requisition <strong>{targetJobCode}</strong>? Active vendors will no longer be able to submit candidates for this position.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setConfirmCloseOpen(false)} variant="outlined" color="secondary">Cancel</Button>
          <Button onClick={handleCloseJobConfirm} variant="contained" color="warning">Close Job</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Requisition Confirm */}
      <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Delete Requisition</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to DELETE the job requisition <strong>{targetJobCode}</strong>? This action is permanent and deletes all candidate submission history for this position.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setConfirmDeleteOpen(false)} variant="outlined" color="secondary">Cancel</Button>
          <Button onClick={handleDeleteJobConfirm} variant="contained" color="error">Delete Requisition</Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        message={toastMsg}
      />
    </Box>
  );
}
