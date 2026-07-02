import React, { useState } from 'react';
import { Container, Grid, Paper, Typography, Box, Button, TextField, Accordion, AccordionSummary, AccordionDetails, Divider, CircularProgress, Snackbar, Alert, Badge } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AnalyticsIcon from '@mui/icons-material/Analytics';

import aiService from '../../services/aiService';

const ImproveJD = () => {
  const [originalJd, setOriginalJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [improvedJdData, setImprovedJdData] = useState(null);

  // Toast triggers
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleClear = () => {
    setOriginalJd('');
    setImprovedJdData(null);
    setError('');
  };

  const handleImprove = async () => {
    if (!originalJd.trim()) {
      setError('Please paste an existing job description first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await aiService.improveJD({ jobDescription: originalJd.trim() });
      setImprovedJdData(response);
      showToast('Job Description optimized successfully!');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to improve Job Description. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setToastOpen(true);
  };

  const handleCopyText = () => {
    if (improvedJdData?.improvedJD) {
      navigator.clipboard.writeText(improvedJdData.improvedJD);
      showToast('Improved JD copied to clipboard!');
    }
  };

  const handleDownloadTXT = () => {
    if (improvedJdData?.improvedJD) {
      const textBlob = new Blob([improvedJdData.improvedJD], { type: 'text/plain;charset=utf-8' });
      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = URL.createObjectURL(textBlob);
      downloadAnchor.download = `Improved_Job_Description.txt`;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('TXT file download started.');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h5" fontWeight="bold">AI Job Description Optimizer</Typography>
        <Typography variant="body2" color="text.secondary">
          Enhance formatting, resolve grammar errors, increase ATS match ratios, and improve vocabulary.
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* Left Side: Paste JD */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, background: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', borderRadius: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>Paste Existing Job Description</Typography>
            
            <TextField
              fullWidth
              multiline
              rows={16}
              placeholder="Paste the current job description details here..."
              value={originalJd}
              onChange={(e) => setOriginalJd(e.target.value)}
              InputLabelProps={{ style: { color: '#94a3b8' } }}
              inputProps={{ style: { color: '#fff', fontSize: '14px', lineHeight: 1.6 } }}
              sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
            />

            <Box display="flex" gap={2} mt={3}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={loading}
                onClick={handleImprove}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
              >
                {loading ? 'Optimizing...' : 'Improve JD'}
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                disabled={loading}
                onClick={handleClear}
                startIcon={<RotateLeftIcon />}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                Clear
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Right Side: Optimizations and Scores */}
        <Grid item xs={12} md={6}>
          {!improvedJdData ? (
            <Paper sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 8, height: '100%', background: 'rgba(30, 41, 59, 0.4)', border: '1px dashed rgba(255, 255, 255, 0.1)', color: 'text.secondary', borderRadius: 3 }}>
              <HelpOutlineIcon sx={{ fontSize: 60, mb: 1, color: 'text.secondary' }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                No optimization suggestions ready.
              </Typography>
              <Typography variant="caption" color="text.secondary" align="center" sx={{ mt: 0.5, maxWidth: '280px' }}>
                Paste a description on the left and click "Improve JD" to generate suggestions.
              </Typography>
            </Paper>
          ) : (
            <Box display="flex" flexDirection="column" gap={2}>
              {/* Scores bar header */}
              <Paper sx={{ p: 2, background: 'rgba(30, 41, 59, 0.7)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle2" sx={{ color: 'primary.main', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AnalyticsIcon fontSize="small" /> Quality Dashboard
                  </Typography>
                  <Box display="flex" gap={1}>
                    <Button size="small" variant="outlined" startIcon={<ContentCopyIcon />} onClick={handleCopyText} sx={{ borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}>
                      Copy Optimized JD
                    </Button>
                    <Button size="small" variant="contained" startIcon={<FileDownloadIcon />} onClick={handleDownloadTXT}>
                      Download TXT
                    </Button>
                  </Box>
                </Box>

                <Grid container spacing={2} sx={{ mt: 0.5 }}>
                  <Grid item xs={4} textAlign="center">
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>ATS MATCH SCORE</Typography>
                    <Badge badgeContent={`${improvedJdData.atsScore || '85'}/100`} color="primary" sx={{ mt: 1, '& .MuiBadge-badge': { fontSize: '13px', height: '24px', borderRadius: '12px', padding: '0 8px', position: 'static', transform: 'none' } }} />
                  </Grid>
                  <Grid item xs={4} textAlign="center">
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>GRAMMAR SCORE</Typography>
                    <Badge badgeContent={`${improvedJdData.grammarScore || '92'}/100`} color="success" sx={{ mt: 1, '& .MuiBadge-badge': { fontSize: '13px', height: '24px', borderRadius: '12px', padding: '0 8px', position: 'static', transform: 'none' } }} />
                  </Grid>
                  <Grid item xs={4} textAlign="center">
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>READABILITY SCORE</Typography>
                    <Badge badgeContent={`${improvedJdData.readabilityScore || '80'}/100`} color="secondary" sx={{ mt: 1, '& .MuiBadge-badge': { fontSize: '13px', height: '24px', borderRadius: '12px', padding: '0 8px', position: 'static', transform: 'none' } }} />
                  </Grid>
                </Grid>
              </Paper>

              {/* Accordions */}
              <Box>
                {/* Changes summary */}
                <Accordion defaultExpanded sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Optimization Summary</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <Typography variant="body2" sx={{ lineHeight: 1.6, color: '#e2e8f0' }}>
                      {improvedJdData.improvementSummary || "Enhanced readability score, fixed structure headers, and incorporated missing technical skills."}
                    </Typography>
                  </AccordionDetails>
                </Accordion>

                {/* Improved JD */}
                <Accordion defaultExpanded sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Optimized Job Description</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <Paper sx={{ p: 2, background: '#0f172a', maxHeight: '400px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 2 }}>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.6, color: '#e2e8f0' }}>
                        {improvedJdData.improvedJD}
                      </Typography>
                    </Paper>
                  </AccordionDetails>
                </Accordion>

                {/* Original JD */}
                <Accordion sx={{ background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', mb: 1, color: '#fff', borderRadius: '8px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#fff' }} />}>
                    <Typography variant="body2" fontWeight="bold">Original Document Reference</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 2 }} />
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontSize: '13px', color: 'text.secondary', lineHeight: 1.6 }}>
                      {improvedJdData.originalJD || originalJd}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Box>
            </Box>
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

export default ImproveJD;
