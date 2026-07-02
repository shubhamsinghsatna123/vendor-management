import React, { useState } from 'react';
import { Container, Grid, Paper, Typography, Box, Button, TextField, Select, MenuItem, InputLabel, FormControl, Chip, IconButton, List, ListItem, Divider, CircularProgress, Snackbar, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

import aiService from '../../services/aiService';

const JobDescriptionGenerator = () => {
  // Input form state
  const [jobTitle, setJobTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [experience, setExperience] = useState('');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [budget, setBudget] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [openings, setOpenings] = useState(1);

  // Skill states
  const [primarySkills, setPrimarySkills] = useState([]);
  const [primaryInput, setPrimaryInput] = useState('');
  const [secondarySkills, setSecondarySkills] = useState([]);
  const [secondaryInput, setSecondaryInput] = useState('');

  // Dynamic Lists
  const [responsibilities, setResponsibilities] = useState(['']);
  const [benefits, setBenefits] = useState(['']);

  // UI flow states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedJd, setGeneratedJd] = useState(null);
  
  // Toast triggers
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Handle dynamic additions
  const handleAddResponsibility = () => setResponsibilities([...responsibilities, '']);
  const handleRemoveResponsibility = (index) => {
    const list = [...responsibilities];
    list.splice(index, 1);
    setResponsibilities(list);
  };
  const handleResponsibilityChange = (index, value) => {
    const list = [...responsibilities];
    list[index] = value;
    setResponsibilities(list);
  };

  const handleAddBenefit = () => setBenefits([...benefits, '']);
  const handleRemoveBenefit = (index) => {
    const list = [...benefits];
    list.splice(index, 1);
    setBenefits(list);
  };
  const handleBenefitChange = (index, value) => {
    const list = [...benefits];
    list[index] = value;
    setBenefits(list);
  };

  // Skill Add keypress handlers
  const handleAddPrimarySkill = (e) => {
    if (e.key === 'Enter' && primaryInput.trim()) {
      e.preventDefault();
      if (!primarySkills.includes(primaryInput.trim())) {
        setPrimarySkills([...primarySkills, primaryInput.trim()]);
      }
      setPrimaryInput('');
    }
  };

  const handleRemovePrimarySkill = (skill) => {
    setPrimarySkills(primarySkills.filter((s) => s !== skill));
  };

  const handleAddSecondarySkill = (e) => {
    if (e.key === 'Enter' && secondaryInput.trim()) {
      e.preventDefault();
      if (!secondarySkills.includes(secondaryInput.trim())) {
        setSecondarySkills([...secondarySkills, secondaryInput.trim()]);
      }
      setSecondaryInput('');
    }
  };

  const handleRemoveSecondarySkill = (skill) => {
    setSecondarySkills(secondarySkills.filter((s) => s !== skill));
  };

  const handleReset = () => {
    setJobTitle('');
    setClientName('');
    setExperience('');
    setEmploymentType('FULL_TIME');
    setBudget('');
    setLocation('');
    setPriority('MEDIUM');
    setOpenings(1);
    setPrimarySkills([]);
    setSecondarySkills([]);
    setResponsibilities(['']);
    setBenefits(['']);
    setGeneratedJd(null);
    setError('');
  };

  const validate = () => {
    if (!jobTitle.trim()) return 'Job Title is required.';
    if (!experience.trim()) return 'Experience is required.';
    if (!location.trim()) return 'Work Location is required.';
    if (primarySkills.length === 0) return 'Please add at least one primary skill.';
    return null;
  };

  const handleGenerate = async () => {
    const valError = validate();
    if (valError) {
      setError(valError);
      return;
    }

    setLoading(true);
    setError('');
    
    // Prepare request DTO matching Module 2 specifications
    const payload = {
      jobTitle: jobTitle.trim(),
      experience: experience.trim(),
      employmentType,
      location: location.trim(),
      budget: budget.trim() || undefined,
      clientName: clientName.trim() || undefined,
      priority,
      primarySkills,
      secondarySkills,
      responsibilities: responsibilities.filter((r) => r.trim() !== ''),
      benefits: benefits.filter((b) => b.trim() !== ''),
    };

    try {
      const response = await aiService.generateJD(payload);
      setGeneratedJd(response);
      showToast('Job Description generated successfully!');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to generate job description. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setToastOpen(true);
  };

  const handleCopyText = () => {
    if (generatedJd) {
      const plainText = `
JOB TITLE: ${jobTitle}
LOCATION: ${location}
EMPLOYMENT TYPE: ${employmentType}

JOB SUMMARY:
${generatedJd.summary}

KEY RESPONSIBILITIES:
${generatedJd.responsibilities?.map((r) => `- ${r}`).join('\n')}

REQUIRED SKILLS:
${generatedJd.requiredSkills?.map((s) => `- ${s}`).join('\n')}

PREFERRED SKILLS:
${generatedJd.preferredSkills?.map((s) => `- ${s}`).join('\n')}

QUALIFICATIONS:
${generatedJd.qualification}

BENEFITS:
${generatedJd.benefits?.map((b) => `- ${b}`).join('\n')}
      `;
      navigator.clipboard.writeText(plainText.strip());
      showToast('Job description text copied!');
    }
  };

  const handleDownloadTXT = () => {
    if (generatedJd) {
      const plainText = `
JOB DESCRIPTION: ${jobTitle}
=======================================
Summary:
${generatedJd.summary}

Roles & Responsibilities:
${generatedJd.responsibilities?.map((r) => `- ${r}`).join('\n')}

Required Skills:
${generatedJd.requiredSkills?.map((s) => `- ${s}`).join('\n')}

Qualifications:
${generatedJd.qualification}

Benefits:
${generatedJd.benefits?.map((b) => `- ${b}`).join('\n')}
      `;
      const textBlob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = URL.createObjectURL(textBlob);
      downloadAnchor.download = `${jobTitle.replace(/\s+/g, '_')}_JD.txt`;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('TXT file download started.');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h5" fontWeight="bold">AI Job Description Generator</Typography>
        <Typography variant="body2" color="text.secondary">
          Generate ATS-optimized, high-converting job specifications using OpenAI.
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* Left Side: Parameters Form */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, background: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', borderRadius: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={3}>Job Specifications</Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  label="Job Title"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  InputLabelProps={{ style: { color: '#94a3b8' } }}
                  inputProps={{ style: { color: '#fff' } }}
                  sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Client Name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  InputLabelProps={{ style: { color: '#94a3b8' } }}
                  inputProps={{ style: { color: '#fff' } }}
                  sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  label="Experience (e.g. 3-5 Years)"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  InputLabelProps={{ style: { color: '#94a3b8' } }}
                  inputProps={{ style: { color: '#fff' } }}
                  sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}>
                  <InputLabel style={{ color: '#94a3b8' }}>Employment Type</InputLabel>
                  <Select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    label="Employment Type"
                    style={{ color: '#fff' }}
                  >
                    <MenuItem value="FULL_TIME">Full-time</MenuItem>
                    <MenuItem value="PART_TIME">Part-time</MenuItem>
                    <MenuItem value="CONTRACT">Contract</MenuItem>
                    <MenuItem value="INTERNSHIP">Internship</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Budget (optional)"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  InputLabelProps={{ style: { color: '#94a3b8' } }}
                  inputProps={{ style: { color: '#fff' } }}
                  sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  label="Work Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  InputLabelProps={{ style: { color: '#94a3b8' } }}
                  inputProps={{ style: { color: '#fff' } }}
                  sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                />
              </Grid>

              {/* Primary skills */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Primary Skills (Press Enter to add)"
                  value={primaryInput}
                  onChange={(e) => setPrimaryInput(e.target.value)}
                  onKeyDown={handleAddPrimarySkill}
                  InputLabelProps={{ style: { color: '#94a3b8' } }}
                  inputProps={{ style: { color: '#fff' } }}
                  sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                  helperText="At least one skill is required."
                />
                <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                  {primarySkills.map((skill) => (
                    <Chip key={skill} label={skill} onDelete={() => handleRemovePrimarySkill(skill)} size="small" />
                  ))}
                </Box>
              </Grid>

              {/* Secondary skills */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Secondary Skills (Press Enter to add)"
                  value={secondaryInput}
                  onChange={(e) => setSecondaryInput(e.target.value)}
                  onKeyDown={handleAddSecondarySkill}
                  InputLabelProps={{ style: { color: '#94a3b8' } }}
                  inputProps={{ style: { color: '#fff' } }}
                  sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                />
                <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                  {secondarySkills.map((skill) => (
                    <Chip key={skill} label={skill} onDelete={() => handleRemoveSecondarySkill(skill)} size="small" />
                  ))}
                </Box>
              </Grid>

              {/* Responsibilities list */}
              <Grid item xs={12}>
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', my: 2 }} />
                <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ display: 'block', mb: 1 }}>
                  KEY RESPONSIBILITIES
                </Typography>
                {responsibilities.map((resp, i) => (
                  <Box key={i} display="flex" gap={1} mb={1}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder={`Responsibility #${i + 1}`}
                      value={resp}
                      onChange={(e) => handleResponsibilityChange(i, e.target.value)}
                      InputLabelProps={{ style: { color: '#94a3b8' } }}
                      inputProps={{ style: { color: '#fff' } }}
                      sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                    />
                    {responsibilities.length > 1 && (
                      <IconButton onClick={() => handleRemoveResponsibility(i)} color="error" size="small">
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                ))}
                <Button size="small" startIcon={<AddIcon />} onClick={handleAddResponsibility}>
                  Add Item
                </Button>
              </Grid>

              {/* Benefits list */}
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ display: 'block', mb: 1, mt: 2 }}>
                  EMPLOYEE BENEFITS
                </Typography>
                {benefits.map((benefit, i) => (
                  <Box key={i} display="flex" gap={1} mb={1}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder={`Benefit #${i + 1}`}
                      value={benefit}
                      onChange={(e) => handleBenefitChange(i, e.target.value)}
                      InputLabelProps={{ style: { color: '#94a3b8' } }}
                      inputProps={{ style: { color: '#fff' } }}
                      sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#475569' } } }}
                    />
                    {benefits.length > 1 && (
                      <IconButton onClick={() => handleRemoveBenefit(i)} color="error" size="small">
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                ))}
                <Button size="small" startIcon={<AddIcon />} onClick={handleAddBenefit}>
                  Add Item
                </Button>
              </Grid>
            </Grid>

            <Box display="flex" gap={2} mt={4}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                disabled={loading}
                onClick={handleGenerate}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
              >
                {loading ? 'Generating...' : 'Generate JD'}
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

        {/* Right Side: Preview JD Pane */}
        <Grid item xs={12} md={6}>
          {!generatedJd ? (
            <Paper sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 8, height: '100%', background: 'rgba(30, 41, 59, 0.4)', border: '1px dashed rgba(255, 255, 255, 0.1)', color: 'text.secondary', borderRadius: 3 }}>
              <HelpOutlineIcon sx={{ fontSize: 60, mb: 1, color: 'text.secondary' }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                No job description preview available.
              </Typography>
              <Typography variant="caption" color="text.secondary" align="center" sx={{ mt: 0.5, maxWidth: '280px' }}>
                Fill in the job details on the left and click "Generate JD" to start.
              </Typography>
            </Paper>
          ) : (
            <Box display="flex" flexDirection="column" gap={2}>
              {/* Header Action toolbar */}
              <Paper sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(30, 41, 59, 0.7)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 2 }}>
                <Typography variant="subtitle2" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                  ATS Optimized Preview
                </Typography>
                <Box display="flex" gap={1}>
                  <Button size="small" variant="outlined" startIcon={<ContentCopyIcon />} onClick={handleCopyText} sx={{ borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}>
                    Copy Text
                  </Button>
                  <Button size="small" variant="contained" startIcon={<FileDownloadIcon />} onClick={handleDownloadTXT}>
                    Download JD
                  </Button>
                </Box>
              </Paper>

              {/* JD Document Layout */}
              <Paper sx={{ p: 4, background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(255,255,255,0.08)', color: '#e2e8f0', borderRadius: 3, maxHeight: '700px', overflowY: 'auto' }}>
                <Typography variant="h6" fontWeight="bold" color="primary.main" gutterBottom>
                  {jobTitle}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', mb: 2, color: 'text.secondary', fontWeight: 'bold' }}>
                  LOCATION: {location} | TYPE: {employmentType.replace('_', ' ')}
                </Typography>
                
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)', mb: 3 }} />

                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#fff', mb: 1 }}>
                  Job Summary
                </Typography>
                <Typography variant="body2" sx={{ mb: 3, lineHeight: 1.6 }}>
                  {generatedJd.summary}
                </Typography>

                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#fff', mb: 1 }}>
                  Roles & Responsibilities
                </Typography>
                <List sx={{ listStyleType: 'disc', pl: 2, mb: 3, '& .MuiListItem-root': { display: 'list-item', p: 0.5, color: '#e2e8f0' } }}>
                  {generatedJd.responsibilities?.map((item, i) => (
                    <ListItem key={i}>
                      <Typography variant="body2">{item}</Typography>
                    </ListItem>
                  ))}
                </List>

                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#fff', mb: 1 }}>
                  Required Skills
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={0.5} mb={3}>
                  {generatedJd.requiredSkills?.map((skill, i) => (
                    <Chip key={i} label={skill} size="small" sx={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
                  ))}
                </Box>

                {generatedJd.preferredSkills?.length > 0 && (
                  <>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#fff', mb: 1 }}>
                      Preferred Skills (Nice to Have)
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={0.5} mb={3}>
                      {generatedJd.preferredSkills.map((skill, i) => (
                        <Chip key={i} label={skill} size="small" sx={{ background: 'rgba(56,189,248,0.1)', border: '1px solid rgba(56,189,248,0.2)', color: 'primary.main' }} />
                      ))}
                    </Box>
                  </>
                )}

                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#fff', mb: 1 }}>
                  Experience & Qualifications
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Experience:</strong> {generatedJd.experience || experience}
                </Typography>
                <Typography variant="body2" sx={{ mb: 3 }}>
                  <strong>Qualification:</strong> {generatedJd.qualification}
                </Typography>

                {generatedJd.benefits?.length > 0 && (
                  <>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#fff', mb: 1 }}>
                      Employee Benefits
                    </Typography>
                    <List sx={{ listStyleType: 'circle', pl: 2, mb: 3, '& .MuiListItem-root': { display: 'list-item', p: 0.5, color: '#e2e8f0' } }}>
                      {generatedJd.benefits.map((item, i) => (
                        <ListItem key={i}>
                          <Typography variant="body2">{item}</Typography>
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}

                {clientName && (
                  <>
                    <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#fff', mb: 1 }}>
                      About the Client
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 3, lineHeight: 1.6 }}>
                      {generatedJd.aboutClient || `Operating in partnership with our client ${clientName}.`}
                    </Typography>
                  </>
                )}

                <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mt: 4, fontStyle: 'italic' }}>
                  Equal Opportunity Employer Statement: {generatedJd.equalOpportunityStatement || "Our client is an equal opportunity employer. All qualified applicants will receive consideration for employment without regard to race, color, religion, sex, national origin, disability, or protected veteran status."}
                </Typography>
              </Paper>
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

export default JobDescriptionGenerator;
