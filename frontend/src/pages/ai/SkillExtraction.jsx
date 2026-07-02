import React, { useState, useRef } from 'react';
import { Container, Grid, Paper, Typography, Box, Button, TextField, Tabs, Tab, Chip, Alert, Divider, CircularProgress, Snackbar } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloseIcon from '@mui/icons-material/Close';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import PsychologyIcon from '@mui/icons-material/Psychology';

import aiService from '../../services/aiService';

const SkillExtraction = () => {
  const fileInputRef = useRef(null);
  const [tabValue, setTabValue] = useState(0); // 0 = File upload, 1 = Paste text
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [textInput, setTextInput] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [extractedSkills, setExtractedSkills] = useState(null);

  // Toast triggers
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setError('');
  };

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
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const isDocxExtension = selectedFile.name.endsWith('.docx');
    
    if (!allowedTypes.includes(selectedFile.type) && !isDocxExtension) {
      return 'Unsupported file format. Only PDF and DOCX files are allowed.';
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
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
      if (fileError) setError(fileError);
      else setFile(droppedFile);
    }
  };

  const handleFileSelect = (e) => {
    setError('');
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const fileError = validateFile(selectedFile);
      if (fileError) setError(fileError);
      else setFile(selectedFile);
    }
  };

  const handleReset = () => {
    setFile(null);
    setTextInput('');
    setExtractedSkills(null);
    setError('');
  };

  const handleExtract = async () => {
    setError('');
    setLoading(true);

    try {
      let response;
      if (tabValue === 0) {
        // File Upload Extraction
        if (!file) {
          setError('Please upload a resume file first.');
          setLoading(false);
          return;
        }
        // Use resume service or helper endpoints
        response = await aiService.parseResume(file);
      } else {
        // Paste Text Extraction
        if (!textInput.trim()) {
          setError('Please paste text description first.');
          setLoading(false);
          return;
        }
        response = await aiService.extractSkills({ text: textInput.trim() });
      }

      // Check format of response and match keys
      const dataMapping = response.skills || response;
      setExtractedSkills(dataMapping);
      showToast('Skills extracted successfully!');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to extract skills. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setToastOpen(true);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h5" fontWeight="bold">AI Skill Extractor</Typography>
        <Typography variant="body2" color="text.secondary">
          Analyze resumes or job descriptions to identify specific frameworks, languages, clouds, and databases.
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* Left Side Input */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, background: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', borderRadius: 3 }}>
            <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 3, borderBottom: '1px solid rgba(255,255,255,0.1)', '& .MuiTab-root': { color: '#94a3b8', fontWeight: 'bold' } }}>
              <Tab label="Upload Resume" />
              <Tab label="Paste Text" />
            </Tabs>

            {tabValue === 0 ? (
              // Tab 0: File drag and drop
              !file ? (
                <Box
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current.click()}
                  sx={{
                    border: '2px dashed',
                    borderColor: dragOver ? 'primary.main' : 'rgba(255,255,255,0.2)',
                    borderRadius: 3,
                    py: 8,
                    px: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: dragOver ? 'rgba(56, 189, 248, 0.08)' : 'transparent',
                    '&:hover': { borderColor: 'primary.main', backgroundColor: 'rgba(56, 189, 248, 0.04)' }
                  }}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept=".pdf,.docx"
                    onChange={handleFileSelect}
                  />
                  <UploadFileIcon sx={{ fontSize: 45, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body2" fontWeight="bold">Drag & Drop Resume</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    Supported formats: PDF, DOCX
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 3, p: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <UploadFileIcon sx={{ color: 'primary.main' }} />
                      <Typography variant="body2" fontWeight="bold" noWrap sx={{ maxWidth: '180px' }}>
                        {file.name}
                      </Typography>
                    </Box>
                    <IconButton size="small" onClick={() => setFile(null)} sx={{ color: 'error.main' }}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              )
            ) : (
              // Tab 1: Paste text
              <TextField
                fullWidth
                multiline
                rows={8}
                placeholder="Paste job description or candidate bio text here..."
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                inputProps={{ style: { color: '#fff', fontSize: '13px' } }}
                sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
              />
            )}

            <Box display="flex" gap={2} mt={4}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={loading}
                onClick={handleExtract}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
              >
                {loading ? 'Analyzing...' : 'Extract Skills'}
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

        {/* Right Side Output */}
        <Grid item xs={12} md={7}>
          {!extractedSkills ? (
            <Paper sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 8, height: '100%', background: 'rgba(30, 41, 59, 0.4)', border: '1px dashed rgba(255, 255, 255, 0.1)', color: 'text.secondary', borderRadius: 3 }}>
              <HelpOutlineIcon sx={{ fontSize: 60, mb: 1, color: 'text.secondary' }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                No skill analysis available.
              </Typography>
              <Typography variant="caption" color="text.secondary" align="center" sx={{ mt: 0.5, maxWidth: '280px' }}>
                Upload a document or paste text description on the left to start.
              </Typography>
            </Paper>
          ) : (
            <Paper sx={{ p: 4, background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255, 255, 255, 0.08)', color: '#fff', borderRadius: 3, minHeight: '100%' }}>
              <Typography variant="subtitle2" fontWeight="bold" color="primary.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <PsychologyIcon /> Skill Categorization results
              </Typography>

              {Object.entries(extractedSkills).map(([groupKey, skillList]) => {
                if (!Array.isArray(skillList) || skillList.length === 0) return null;
                const groupTitle = groupKey.replace('_', ' ').toUpperCase();
                return (
                  <Box key={groupKey} sx={{ mb: 3 }}>
                    <Typography variant="caption" sx={{ color: 'primary.main', display: 'block', fontWeight: 'bold', mb: 1 }}>
                      {groupTitle}
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={1}>
                      {skillList.map((skillItem, i) => (
                        <Chip key={i} label={skillItem} size="small" sx={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
                      ))}
                    </Box>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mt: 2 }} />
                  </Box>
                );
              })}
            </Paper>
          )}
        </Grid>
      </Grid>

      {/* Snackbar triggers */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        message={toastMessage}
      />
    </Container>
  );
};

export default SkillExtraction;
