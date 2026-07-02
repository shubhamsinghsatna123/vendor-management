import React, { useState, useRef } from 'react';
import { Container, Grid, Paper, Typography, Box, Button, LinearProgress, Chip, Accordion, AccordionSummary, AccordionDetails, Alert, Divider, Snackbar, List, ListItem, ListItemText } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

import aiService from '../../services/aiService';

const ResumeParser = () => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parsedData, setParsedData] = useState(null);
  
  // Toast notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Drag and Drop triggers
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const validateFile = (selectedFile) => {
    if (!selectedFile) return 'Please select a file.';
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // docx
    ];
    const isDocxExtension = selectedFile.name.endsWith('.docx');
    
    if (!allowedTypes.includes(selectedFile.type) && !isDocxExtension) {
      return 'Unsupported file format. Only PDF and DOCX files are allowed.';
    }

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (selectedFile.size > maxSize) {
      return 'File exceeds maximum limit of 5MB.';
    }

    return null;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    setError('');

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const fileError = validateFile(droppedFile);
      if (fileError) {
        setError(fileError);
      } else {
        setFile(droppedFile);
      }
    }
  };

  const handleFileSelect = (e) => {
    setError('');
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const fileError = validateFile(selectedFile);
      if (fileError) {
        setError(fileError);
      } else {
        setFile(selectedFile);
      }
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setProgress(0);
    setError('');
  };

  const handleReset = () => {
    handleRemoveFile();
    setParsedData(null);
  };

  const handleParse = async () => {
    if (!file) {
      setError('Please upload a resume file first.');
      return;
    }

    setLoading(true);
    setError('');
    setProgress(10); // Start progress bar trigger

    try {
      const response = await aiService.parseResume(file, (percent) => {
        setProgress(percent);
      });
      setParsedData(response);
      showToast('Resume parsed successfully.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to parse resume. Please check the file contents.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setToastOpen(true);
  };

  const handleCopySummary = () => {
    if (parsedData?.summary) {
      navigator.clipboard.writeText(parsedData.summary);
      showToast('Summary copied to clipboard!');
    }
  };

  const handleDownloadJSON = () => {
    if (parsedData) {
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(parsedData, null, 2))}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `${parsedData.name.replace(/\s+/g, '_')}_parsed_resume.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('JSON file download started.');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h5" fontWeight="bold">AI Resume Parser</Typography>
        <Typography variant="body2" color="text.secondary">
          Extract candidate records instantly from raw PDF or DOCX documents.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Side: Upload Control Panel */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, background: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', borderRadius: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>Resume Upload</Typography>
            
            {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

            {/* Drag & Drop Area */}
            {!file ? (
              <Box
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
                sx={{
                  border: '2px dashed',
                  borderColor: dragOver ? 'primary.main' : 'rgba(255,255,255,0.2)',
                  borderRadius: 3,
                  py: 6,
                  px: 3,
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: dragOver ? 'rgba(56, 189, 248, 0.08)' : 'transparent',
                  transition: 'background-color 0.2s, border-color 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    backgroundColor: 'rgba(56, 189, 248, 0.04)',
                  }
                }}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  accept=".pdf,.docx"
                  onChange={handleFileSelect}
                />
                <UploadFileIcon sx={{ fontSize: 45, color: dragOver ? 'primary.main' : 'text.secondary', mb: 1 }} />
                <Typography variant="body2" fontWeight="bold" color="text.primary">
                  Drag & Drop Resume File Here
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                  or click to browse from explorer
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5, fontSize: 11 }}>
                  Supported formats: PDF, DOCX (Max 5MB)
                </Typography>
              </Box>
            ) : (
              <Box sx={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 3, p: 2, mb: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
                    <UploadFileIcon sx={{ color: 'primary.main' }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight="bold" noWrap sx={{ color: '#fff' }}>
                        {file.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatFileSize(file.size)}
                      </Typography>
                    </Box>
                  </Box>
                  <Button size="small" onClick={handleRemoveFile} sx={{ color: 'error.main', minWidth: 0, p: 0.5 }}>
                    <CloseIcon fontSize="small" />
                  </Button>
                </Box>

                {loading && (
                  <Box sx={{ width: '100%', mt: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Uploading & Parsing: {progress}%
                    </Typography>
                    <LinearProgress variant="determinate" value={progress} sx={{ height: 6, borderRadius: 2 }} />
                  </Box>
                )}
              </Box>
            )}

            <Box display="flex" gap={2} mt={3}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={loading || !file}
                onClick={handleParse}
                startIcon={<PlayArrowIcon />}
              >
                Parse Resume
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                disabled={loading}
                onClick={handleReset}
                startIcon={<RotateLeftIcon />}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                Reset
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Right Side: Parsed View Display */}
        <Grid item xs={12} md={7}>
          {!parsedData ? (
            <Paper sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 8, height: '100%', background: 'rgba(30, 41, 59, 0.4)', border: '1px dashed rgba(255, 255, 255, 0.1)', color: 'text.secondary', borderRadius: 3 }}>
              <HelpOutlineIcon sx={{ fontSize: 60, mb: 1, color: 'text.secondary' }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                No parsed information available.
              </Typography>
              <Typography variant="caption" color="text.secondary" align="center" sx={{ mt: 0.5, maxWidth: '280px' }}>
                Upload a document on the left and click "Parse Resume" to display details.
              </Typography>
            </Paper>
          ) : (
            <Box display="flex" flexDirection="column" gap={2}>
              {/* Header Action toolbar */}
              <Paper sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(30, 41, 59, 0.7)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 2 }}>
                <Typography variant="subtitle2" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                  Parsed Output profile: {parsedData.name}
                </Typography>
                <Box display="flex" gap={1}>
                  <Button size="small" variant="outlined" startIcon={<ContentCopyIcon />} onClick={handleCopySummary} sx={{ borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}>
                    Copy Summary
                  </Button>
                  <Button size="small" variant="contained" startIcon={<FileDownloadIcon />} onClick={handleDownloadJSON}>
                    JSON Download
                  </Button>
                </Box>
              </Paper>

              {/* Parsed Accordion Sections */}
              <Box>
                {/* Section 1: Personal Details */}
                <Accordion defaultExpanded sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Personal Information</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <Grid container spacing={2}>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Name</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.name}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Email Address</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.email}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Phone</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.phone}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">LinkedIn</Typography>
                        <Typography variant="body2" fontWeight={500} sx={{ wordBreak: 'break-all' }}>{parsedData.personal_details?.linkedin || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">GitHub</Typography>
                        <Typography variant="body2" fontWeight={500} sx={{ wordBreak: 'break-all' }}>{parsedData.personal_details?.github || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Address</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.personal_details?.address || 'N/A'}</Typography>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>

                {/* Section 2: Professional Info */}
                <Accordion sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Professional Details</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <Grid container spacing={2}>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Current Company</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.current_company}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Current Designation</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.designation}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Total Experience</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.experience}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Relevant Experience</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.professional_details?.relevant_experience || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Notice Period</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.professional_details?.notice_period || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <Typography variant="caption" color="text.secondary">Location</Typography>
                        <Typography variant="body2" fontWeight={500}>{parsedData.professional_details?.current_location || 'N/A'}</Typography>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>

                {/* Section 3: Skills */}
                <Accordion sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Skills</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    
                    {/* Render helper functions to list Chip rows */}
                    {Object.entries(parsedData.skills || {}).map(([skillType, skillList]) => {
                      if (!Array.isArray(skillList) || skillList.length === 0) return null;
                      const titleLabel = skillType.replace('_', ' ').toUpperCase();
                      return (
                        <Box key={skillType} sx={{ mb: 2 }}>
                          <Typography variant="caption" color="primary.main" fontWeight="bold" sx={{ display: 'block', mb: 1 }}>
                            {titleLabel}
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={1}>
                            {skillList.map((skillItem, i) => (
                              <Chip key={i} label={skillItem} size="small" sx={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
                            ))}
                          </Box>
                        </Box>
                      );
                    })}
                  </AccordionDetails>
                </Accordion>

                {/* Section 4: Projects */}
                <Accordion sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Projects</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <List disablePadding>
                      {parsedData.projects?.length > 0 ? (
                        parsedData.projects.map((project, i) => (
                          <ListItem key={i} disableGutters sx={{ flexDirection: 'column', alignItems: 'flex-start', mb: 2, '&:last-child': { mb: 0 } }}>
                            <Box display="flex" justifyContent="space-between" width="100%">
                              <Typography variant="body2" fontWeight="bold" color="primary.main">{project.project_name}</Typography>
                              <Typography variant="caption" color="text.secondary">{project.duration}</Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', my: 0.5 }}>
                              Role: {project.role || 'N/A'}
                            </Typography>
                            <Typography variant="body2" color="text.primary" sx={{ mb: 1 }}>
                              {project.description}
                            </Typography>
                            <Box display="flex" flexWrap="wrap" gap={0.5}>
                              {project.technologies_used?.map((tech, j) => (
                                <Chip key={j} label={tech} size="small" sx={{ fontSize: 10, height: 20 }} />
                              ))}
                            </Box>
                            {i < parsedData.projects.length - 1 && <Divider sx={{ width: '100%', mt: 2, borderColor: 'rgba(255,255,255,0.05)' }} />}
                          </ListItem>
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">No projects listed.</Typography>
                      )}
                    </List>
                  </AccordionDetails>
                </Accordion>

                {/* Section 5: Education */}
                <Accordion sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Education</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <List disablePadding>
                      {parsedData.education?.length > 0 ? (
                        parsedData.education.map((edu, i) => (
                          <ListItem key={i} disableGutters sx={{ mb: 1, '&:last-child': { mb: 0 } }}>
                            <ListItemText
                              primary={<Typography variant="body2" fontWeight="bold">{edu.degree}</Typography>}
                              secondary={
                                <Typography variant="caption" color="text.secondary">
                                  {edu.college || edu.university} {edu.passing_year && `(Passing Year: ${edu.passing_year})`}
                                </Typography>
                              }
                            />
                          </ListItem>
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">No education details listed.</Typography>
                      )}
                    </List>
                  </AccordionDetails>
                </Accordion>

                {/* Section 6: Certifications */}
                <Accordion sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Certifications</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <Box display="flex" flexWrap="wrap" gap={1}>
                      {parsedData.certifications?.length > 0 ? (
                        parsedData.certifications.map((cert, i) => (
                          <Chip key={i} label={cert} size="small" sx={{ background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.2)', color: 'primary.main' }} />
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">No certifications listed.</Typography>
                      )}
                    </Box>
                  </AccordionDetails>
                </Accordion>

                {/* Section 7: Summary */}
                <Accordion sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Candidate Summary</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                      {parsedData.summary}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Box>
            </Box>
          )}
        </Grid>
      </Grid>

      {/* Action Success Toast notifications */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        message={toastMessage}
      />
    </Container>
  );
};

export default ResumeParser;
