import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import jobService from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Grid,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Alert,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import WorkIcon from '@mui/icons-material/Work';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PeopleIcon from '@mui/icons-material/People';
import HistoryIcon from '@mui/icons-material/History';
import DescriptionIcon from '@mui/icons-material/Description';

export default function JobDetails() {
  const { jobCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Tab State
  const [activeTab, setActiveTab] = useState(0);

  // API State
  const [job, setJob] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await jobService.getJob(jobCode);
        if (res && res.success) {
          setJob(res.data);
        }

        // Fetch submissions for this job
        const subRes = await jobService.getSubmissionsByJob(jobCode);
        if (subRes && subRes.success) {
          setSubmissions(subRes.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch job specification details.');
      } finally {
        setLoading(false);
      }
    };

    if (jobCode) {
      fetchJobDetails();
    }
  }, [jobCode]);

  const handleTabChange = (event, newValue) => {
    if (user?.role === 'VENDOR' && newValue !== 0) return;
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" py={10}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !job) {
    return (
      <Box py={4}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/jobs')} sx={{ mb: 2 }}>
          Back to List
        </Button>
        <Alert severity="error">{error || 'Job details could not be found.'}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Page Header */}
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/jobs')} sx={{ mb: 3 }}>
        Back to Jobs
      </Button>

      <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
        <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="flex-start" gap={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'rgba(25, 118, 210, 0.08)', color: 'primary.main', width: 56, height: 56 }}>
              <WorkIcon />
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={800}>{job.jobTitle}</Typography>
              <Box display="flex" gap={1.5} alignItems="center" mt={0.5}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  {job.jobCode}
                </Typography>
                <Chip size="small" label={job.status} color={job.status === 'PUBLISHED' ? 'success' : 'default'} sx={{ fontWeight: 'bold', fontSize: '0.75rem', borderRadius: 1 }} />
                <Chip size="small" label={job.priority} color={job.priority === 'HIGH' ? 'error' : 'default'} sx={{ fontWeight: 'bold', fontSize: '0.75rem', borderRadius: 1 }} />
              </Box>
            </Box>
          </Box>
          {user?.role !== 'VENDOR' && (
            <Box display="flex" gap={1}>
              <Button variant="outlined" size="small" onClick={() => navigate('/jobs')}>Modify</Button>
              <Button variant="contained" size="small">Publish</Button>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Tabs Layout */}
      <Paper sx={{ borderRadius: 3, overflow: 'hidden', mb: 4 }}>
        <Tabs value={activeTab} onChange={handleTabChange} indicatorColor="primary" textColor="primary" variant="scrollable">
          <Tab label="Overview" icon={<DescriptionIcon />} iconPosition="start" />
          {user?.role !== 'VENDOR' && <Tab label="Submissions" icon={<PeopleIcon />} iconPosition="start" />}
          {user?.role !== 'VENDOR' && <Tab label="Documents" icon={<ListAltIcon />} iconPosition="start" />}
          {user?.role !== 'VENDOR' && <Tab label="History" icon={<HistoryIcon />} iconPosition="start" />}
        </Tabs>
        <Divider />

        <Box sx={{ p: 3 }}>
          {/* TAB 0: OVERVIEW */}
          {activeTab === 0 && (
            <Grid container spacing={4}>
              <Grid item xs={12} md={8}>
                <Typography variant="h6" fontWeight={700} gutterBottom>AI-Generated Summary</Typography>
                <Typography variant="body2" color="text.secondary" paragraph sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {job.summary || 'Summary description currently unavailable.'}
                </Typography>

                <Typography variant="h6" fontWeight={700} gutterBottom sx={{ mt: 3 }}>Core Responsibilities</Typography>
                {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 ? (
                  <List size="small">
                    {job.responsibilities.map((resp, i) => (
                      <ListItem key={i} sx={{ px: 0, py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}><CheckCircleIcon color="primary" sx={{ fontSize: 16 }} /></ListItemIcon>
                        <ListItemText primary={resp} primaryTypographyProps={{ variant: 'body2' }} />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary">No duties configured.</Typography>
                )}

                <Typography variant="h6" fontWeight={700} gutterBottom sx={{ mt: 3 }}>Compensation & Benefits</Typography>
                {Array.isArray(job.benefits) && job.benefits.length > 0 ? (
                  <List size="small">
                    {job.benefits.map((benefit, i) => (
                      <ListItem key={i} sx={{ px: 0, py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}><CheckCircleIcon color="success" sx={{ fontSize: 16 }} /></ListItemIcon>
                        <ListItemText primary={benefit} primaryTypographyProps={{ variant: 'body2' }} />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary">Standard employment terms apply.</Typography>
                )}
              </Grid>

              <Grid item xs={12} md={4}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Metadata Profile</Typography>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 3 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">CLIENT ACCOUNT</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.clientName || 'N/A'}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">BUDGET RANGE</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.budget || 'N/A'}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">LOCATION</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.location}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">EXPERIENCE</Typography>
                      <Typography variant="body2" fontWeight={600}>{job.experience}</Typography>
                    </Grid>
                  </Grid>
                </Paper>

                <Typography variant="h6" fontWeight={700} gutterBottom>Technical Stack Required</Typography>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="caption" color="text.secondary" display="block" mb={1}>PRIMARY SKILLS</Typography>
                  <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                    {Array.isArray(job.primarySkills) ? job.primarySkills.map(s => (
                      <Chip key={s} label={s} size="small" color="primary" sx={{ borderRadius: 1 }} />
                    )) : 'N/A'}
                  </Box>
                  <Typography variant="caption" color="text.secondary" display="block" mb={1}>SECONDARY SKILLS</Typography>
                  <Box display="flex" flexWrap="wrap" gap={0.5}>
                    {Array.isArray(job.secondarySkills) ? job.secondarySkills.map(s => (
                      <Chip key={s} label={s} size="small" sx={{ borderRadius: 1 }} />
                    )) : 'None listed'}
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          )}

          {/* TAB 1: SUBMISSIONS */}
          {activeTab === 1 && (
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>Submitted Candidates</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Submission Code</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Candidate Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Candidate Email</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Vendor Owner</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {submissions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                          No candidates have been submitted for this job vacancy yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      submissions.map((sub) => (
                        <TableRow key={sub.id} hover>
                          <TableCell><strong>{sub.submissionCode}</strong></TableCell>
                          <TableCell>{sub.candidateName}</TableCell>
                          <TableCell>{sub.candidateEmail}</TableCell>
                          <TableCell>{sub.vendorId}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={sub.status}
                              color={sub.status === 'SUBMITTED' ? 'success' : sub.status === 'DUPLICATE' ? 'error' : 'default'}
                              sx={{ fontWeight: 'bold', borderRadius: 1.5 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* TAB 2: DOCUMENTS */}
          {activeTab === 2 && (
            <Box py={4} textAlign="center" sx={{ color: 'text.secondary' }}>
              No documents (NDAs, contracts, or attachments) have been linked to this requisition profile.
            </Box>
          )}

          {/* TAB 3: HISTORY */}
          {activeTab === 3 && (
            <Box py={4} textAlign="center" sx={{ color: 'text.secondary' }}>
              Requisition audit trail logs will be archived here.
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
