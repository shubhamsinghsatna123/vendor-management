import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Alert,
  Box,
  CircularProgress,
  Divider,
  MenuItem,
  Typography,
  IconButton,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloseIcon from '@mui/icons-material/Close';
import jobService from '../../services/jobService';

const EXPERIENCE_OPTIONS = ['1-2 Years', '2-5 Years', '5-8 Years', '8+ Years'];
const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
const PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'];

export default function JobForm({ open, onClose, job, onSave }) {
  const isEdit = !!(job && job.jobCode);

  const initialFormState = {
    jobTitle: '',
    experience: '',
    employmentType: '',
    location: '',
    budget: '',
    clientName: '',
    priority: 'MEDIUM',
    primarySkills: '',
    secondarySkills: '',
    assignedVendorIds: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (job) {
        setFormData({
          jobTitle: job.jobTitle || '',
          experience: job.experience || '',
          employmentType: job.employmentType || '',
          location: job.location || '',
          budget: job.budget || '',
          clientName: job.clientName || '',
          priority: job.priority || 'MEDIUM',
          primarySkills: job.primarySkills ? job.primarySkills.join(', ') : '',
          secondarySkills: job.secondarySkills ? job.secondarySkills.join(', ') : '',
          assignedVendorIds: job.assignedVendorIds ? job.assignedVendorIds.join(', ') : '',
        });
      } else {
        setFormData(initialFormState);
      }
      setErrors({});
      setApiError('');
    }
  }, [open, job]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.jobTitle.trim()) tempErrors.jobTitle = 'Job title is required.';
    if (!formData.experience.trim()) tempErrors.experience = 'Experience is required.';
    if (!formData.employmentType.trim()) tempErrors.employmentType = 'Employment type is required.';
    if (!formData.location.trim()) tempErrors.location = 'Location is required.';
    if (!formData.primarySkills.trim()) tempErrors.primarySkills = 'At least one primary skill is required.';
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) return;

    // Convert comma-separated skill inputs to lists
    const primarySkillsList = formData.primarySkills.split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);
      
    const secondarySkillsList = formData.secondarySkills.split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const assignedVendorIdsList = formData.assignedVendorIds.split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const payload = {
      ...formData,
      primarySkills: primarySkillsList,
      secondarySkills: secondarySkillsList,
      assignedVendorIds: assignedVendorIdsList,
    };

    setLoading(true);
    try {
      if (isEdit) {
        await jobService.updateJob(job.jobCode, payload);
      } else {
        await jobService.createJob(payload);
      }
      onSave();
      onClose();
    } catch (err) {
      setApiError(err.response?.data?.message || 'Error occurred while communicating with Job Service API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography variant="h6" fontWeight="bold">
            {isEdit ? 'Modify Job Requisition' : 'Generate Requisition via AI'}
          </Typography>
          <IconButton onClick={onClose} size="small" disabled={loading}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ py: 3, position: 'relative' }}>
          {loading && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                bgcolor: 'rgba(255, 255, 255, 0.85)',
                zIndex: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                borderRadius: 2,
              }}
            >
              <CircularProgress size={50} />
              <Typography variant="subtitle2" fontWeight="bold" color="primary.main" className="animate-pulse">
                Calling Python FastAPI to generate ATS-optimized Job Description...
              </Typography>
            </Box>
          )}

          {apiError && <Alert severity="error" sx={{ mb: 3 }}>{apiError}</Alert>}

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="jobTitle"
                label="Job Title"
                placeholder="e.g. Senior Java Backend Developer"
                value={formData.jobTitle}
                onChange={handleChange}
                error={!!errors.jobTitle}
                helperText={errors.jobTitle}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                name="experience"
                label="Required Experience"
                value={formData.experience}
                onChange={handleChange}
                error={!!errors.experience}
                helperText={errors.experience}
                required
              >
                {EXPERIENCE_OPTIONS.map(opt => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                name="employmentType"
                label="Employment Type"
                value={formData.employmentType}
                onChange={handleChange}
                error={!!errors.employmentType}
                helperText={errors.employmentType}
                required
              >
                {EMPLOYMENT_TYPES.map(type => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="location"
                label="Location"
                placeholder="e.g. Bangalore, India or Remote"
                value={formData.location}
                onChange={handleChange}
                error={!!errors.location}
                helperText={errors.location}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="budget"
                label="Budget Requisition"
                placeholder="e.g. 15-20 LPA or $100k-$120k"
                value={formData.budget}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="clientName"
                label="Client Account Name"
                placeholder="e.g. Accenture"
                value={formData.clientName}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                name="priority"
                label="Hiring Priority"
                value={formData.priority}
                onChange={handleChange}
              >
                {PRIORITIES.map(priority => (
                  <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="primarySkills"
                label="Primary Skills (Comma Separated)"
                placeholder="e.g. Java, Spring Boot, Microservices"
                value={formData.primarySkills}
                onChange={handleChange}
                error={!!errors.primarySkills}
                helperText={errors.primarySkills || "These are key skills required for matching checks."}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="secondarySkills"
                label="Secondary Skills (Comma Separated)"
                placeholder="e.g. Docker, AWS, React"
                value={formData.secondarySkills}
                onChange={handleChange}
                helperText="Preferred secondary/good-to-know skills."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="assignedVendorIds"
                label="Assign Partner Vendors (Comma Separated Emails)"
                placeholder="e.g. vendor@vms.com, vendor2@vms.com"
                value={formData.assignedVendorIds}
                onChange={handleChange}
                helperText="Only vendors listed here will be allowed to view and submit candidates to this job."
              />
            </Grid>
          </Grid>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={onClose} disabled={loading} variant="outlined" color="secondary">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            variant="contained"
            color="primary"
            startIcon={<AutoAwesomeIcon />}
            sx={{ px: 4 }}
          >
            Generate Requisition
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
