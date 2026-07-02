import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import resumeService from '../../services/resumeService';
import jobService from '../../services/jobService';
import {
  Container,
  Paper,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Grid,
  Button,
  Chip,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HistoryIcon from '@mui/icons-material/History';
import DownloadIcon from '@mui/icons-material/Download';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

export default function UploadResume() {
  const { user } = useAuth();
  
  // Dynamic Requisition State
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);

  // Form State
  const [selectedJobCode, setSelectedJobCode] = useState('');
  const [file, setFile] = useState(null);
  const [vendorId, setVendorId] = useState('');
  
  // UI Control State
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Automatically extract vendor id if the user has role VENDOR or ADMIN
  useEffect(() => {
    if (user) {
      const vId = user.username;
      setVendorId(vId);
      fetchJobs();
      fetchUploadHistory(vId);
    }
  }, [user]);

  const fetchJobs = async () => {
    setJobsLoading(true);
    try {
      const res = await jobService.getAllJobs();
      if (res && res.success) {
        // Show only published jobs for submission
        const activeJobs = res.data.filter(j => j.status === 'PUBLISHED');
        setJobs(activeJobs);
      }
    } catch (err) {
      console.error('Failed to load active job specifications:', err);
    } finally {
      setJobsLoading(false);
    }
  };

  const fetchUploadHistory = async (vId) => {
    setHistoryLoading(true);
    try {
      const res = await jobService.getSubmissionsByVendor(vId);
      if (res && res.success) {
        setHistory(res.data);
      }
    } catch (err) {
      console.error('Failed to load submissions history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Drag & Drop Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (uploadedFile) => {
    setError(null);
    setSuccessData(null);

    const name = uploadedFile.name;
    const size = uploadedFile.size;
    const extension = name.substring(name.lastIndexOf('.') + 1).toLowerCase();

    if (!['pdf', 'doc', 'docx'].includes(extension)) {
      setError('Invalid file format. Only PDF, DOC, and DOCX files are allowed.');
      setFile(null);
      return;
    }

    if (size > 5 * 1024 * 1024) { // 5MB limit matching backend MAX_FILE_SIZE_BYTES
      setError('File exceeds maximum limit of 5MB.');
      setFile(null);
      return;
    }

    setFile(uploadedFile);
  };

  // Submit two-hop upload pipeline
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessData(null);

    if (!selectedJobCode) {
      setError('Please select a target Job Specification first.');
      return;
    }

    if (!file) {
      setError('Please select a valid resume file.');
      return;
    }

    setLoading(true);
    try {
      // Step 1: Upload raw file to resume-service (Port 8083) to generate unique resumeCode
      // Note: resume-service expects jobId as parameter. We pass the code or jobId.
      const resumeRes = await resumeService.uploadResume(file, selectedJobCode, vendorId);
      if (!resumeRes || !resumeRes.success) {
        throw new Error(resumeRes?.message || 'Failed to upload raw resume to resume-service.');
      }
      
      const generatedResumeCode = resumeRes.data.resumeCode;

      // Step 2: Call jobService.uploadSubmission (Port 8081) to parsing candidate details and checking duplicates
      const submissionRes = await jobService.uploadSubmission(
        file,
        selectedJobCode,
        vendorId,
        generatedResumeCode
      );

      if (submissionRes && submissionRes.success) {
        setSuccessData(submissionRes.data);
        setFile(null);
        setSelectedJobCode('');
        fetchUploadHistory(vendorId);
      } else {
        setError(submissionRes.message || 'Failed to register candidate submission.');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Upload pipeline failed.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadFile = async (code, filename) => {
    try {
      const blobData = await resumeService.downloadResume(code);
      const url = window.URL.createObjectURL(new Blob([blobData]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename || `resume_${code}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Could not download file. Error: ' + err.message);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        
        {/* Left Side: Drag & Drop Dropzone area */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 4, borderRadius: 3 }}>
            <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 800 }}>
              Resume Upload Center
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              Select an open job specification, drag/drop candidate resume (PDF/DOC/DOCX up to 5MB). The AI engine will parse details and verify duplicate warnings.
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
            
            {successData && (
              <Alert 
                severity={successData.status === 'DUPLICATE' ? 'warning' : 'success'} 
                icon={successData.status === 'DUPLICATE' ? <WarningAmberIcon fontSize="inherit" /> : <CheckCircleOutlineIcon fontSize="inherit" />}
                sx={{ mb: 3, borderRadius: 2 }}
              >
                {successData.status === 'DUPLICATE' ? (
                  <>
                    <strong>Duplicate profile flagged!</strong> Candidate submission was flagged as duplicate.<br />
                    Reason: <code>{successData.duplicateReason}</code>
                  </>
                ) : (
                  <>
                    <strong>Success!</strong> Candidate profile registered successfully.<br />
                    Candidate: <strong>{successData.candidateName}</strong> ({successData.candidateEmail})<br />
                    Submission ID: <code>{successData.submissionCode}</code>
                  </>
                )}
              </Alert>
            )}

            <Box component="form" onSubmit={handleUploadSubmit}>
              {/* Job Requisition Selection */}
              <FormControl fullWidth sx={{ mb: 3 }} disabled={jobsLoading || loading}>
                <InputLabel id="job-select-label">Select Target Job Requisition</InputLabel>
                <Select
                  labelId="job-select-label"
                  id="job-select"
                  value={selectedJobCode}
                  label="Select Target Job Requisition"
                  onChange={(e) => setSelectedJobCode(e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  {jobs.map((job) => (
                    <MenuItem key={job.jobCode} value={job.jobCode}>
                      <strong>{job.jobCode}</strong> - {job.jobTitle} ({job.clientName})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Drag and Drop Zone */}
              <Box
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                sx={{
                  border: '2px dashed',
                  borderColor: dragging ? 'primary.main' : 'rgba(0, 0, 0, 0.12)',
                  borderRadius: 3,
                  p: 5,
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: dragging ? 'rgba(25, 118, 210, 0.04)' : 'rgba(0, 0, 0, 0.01)',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    borderColor: 'primary.main',
                    backgroundColor: 'rgba(25, 118, 210, 0.02)',
                  },
                  mb: 4,
                }}
                onClick={() => document.getElementById('file-upload-input').click()}
              >
                <input
                  id="file-upload-input"
                  type="file"
                  hidden
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx"
                  disabled={loading}
                />
                
                <CloudUploadIcon sx={{ fontSize: 52, color: dragging ? 'primary.main' : 'text.secondary', mb: 1.5 }} />
                
                <Typography variant="body1" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                  {file ? file.name : 'Drag & Drop Resume File here'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'or click to browse files (PDF, DOC, DOCX up to 5MB)'}
                </Typography>
              </Box>

              {/* Action Button */}
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                disabled={loading || !file || !selectedJobCode}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <CloudUploadIcon />}
                sx={{ py: 1.5, fontSize: '1rem' }}
              >
                {loading ? 'Processing & Parsing Candidate details...' : 'Submit Resume Profile'}
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Right Side: Upload History/Submissions log */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 4, borderRadius: 3, height: '100%', maxHeight: 560, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" component="h2" gutterBottom sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
              <HistoryIcon sx={{ color: 'secondary.main' }} /> Submissions History
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Track the AI parser status of submissions uploaded by vendor <strong>{vendorId}</strong>.
            </Typography>

            <Divider sx={{ mb: 2 }} />

            {historyLoading ? (
              <Box display="flex" justifyContent="center" alignItems="center" flexGrow={1}>
                <CircularProgress color="secondary" />
              </Box>
            ) : history.length === 0 ? (
              <Box display="flex" justifyContent="center" alignItems="center" flexGrow={1} sx={{ color: 'text.secondary', py: 4 }}>
                No resumes uploaded yet.
              </Box>
            ) : (
              <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
                <List disablePadding>
                  {history.map((sub) => (
                    <React.Fragment key={sub.id}>
                      <ListItem
                        secondaryAction={
                          <Button
                            size="small"
                            variant="outlined"
                            color="secondary"
                            startIcon={<DownloadIcon />}
                            onClick={() => handleDownloadFile(sub.resumeCode, `resume_${sub.candidateName}.pdf`)}
                            sx={{ borderRadius: 2 }}
                          >
                            Get File
                          </Button>
                        }
                        sx={{ py: 1.5, px: 0 }}
                      >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <InsertDriveFileIcon sx={{ color: 'primary.main' }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={sub.candidateName}
                          secondary={
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                              Code: <strong>{sub.submissionCode}</strong> | Job: {sub.jobTitle} <br />
                              Status: &nbsp;
                              <Chip
                                size="small"
                                label={sub.status}
                                color={sub.status === 'SUBMITTED' ? 'success' : sub.status === 'DUPLICATE' ? 'warning' : 'default'}
                                sx={{ height: 16, fontSize: '0.65rem', fontWeight: 'bold', borderRadius: 0.5 }}
                              />
                            </Typography>
                          }
                          primaryTypographyProps={{ sx: { fontWeight: 'bold', fontSize: '0.9rem', noWrap: true, width: '180px', overflow: 'hidden', textOverflow: 'ellipsis' } }}
                        />
                      </ListItem>
                      <Divider />
                    </React.Fragment>
                  ))}
                </List>
              </Box>
            )}
          </Paper>
        </Grid>

      </Grid>
    </Container>
  );
}
