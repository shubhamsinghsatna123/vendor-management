import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Divider,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CircularProgress,
  Alert,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import AssessmentIcon from '@mui/icons-material/Assessment';

export default function ReportsDashboard() {
  const [timeframe, setTimeframe] = useState('7DAYS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Live reports data state
  const [vendorReport, setVendorReport] = useState([]);
  const [jobReport, setJobReport] = useState([]);
  const [candidateReport, setCandidateReport] = useState([]);
  const [duplicateReport, setDuplicateReport] = useState([]);
  const [submissionReport, setSubmissionReport] = useState([]);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const [vendorsRes, jobsRes, candidatesRes, duplicatesRes, submissionsRes] = await Promise.all([
        API.get('/api/reports/vendors'),
        API.get('/api/reports/jobs'),
        API.get('/api/reports/candidates'),
        API.get('/api/reports/duplicates'),
        API.get('/api/reports/submissions'),
      ]);

      if (vendorsRes.data?.success) setVendorReport(vendorsRes.data.data);
      if (jobsRes.data?.success) setJobReport(jobsRes.data.data);
      if (candidatesRes.data?.success) setCandidateReport(candidatesRes.data.data);
      if (duplicatesRes.data?.success) setDuplicateReport(duplicatesRes.data.data);
      if (submissionsRes.data?.success) setSubmissionReport(submissionsRes.data.data);

    } catch (err) {
      console.error(err);
      setError('Connection failure: could not fetch live report metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExportCSV = (data, filename) => {
    if (!data || data.length === 0) {
      alert('No data available to export.');
      return;
    }
    const keys = Object.keys(data[0]);
    const headers = keys.join(',') + '\n';
    const rows = data.map(item => 
      keys.map(key => `"${String(item[key] || '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" py={12} flexGrow={1}>
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2, fontWeight: 600 }}>Assembling live system report tables...</Typography>
      </Box>
    );
  }

  // Calculate stats for charts dynamically from jobReport and submissionReport
  const publishedCount = jobReport.filter(j => j.status === 'PUBLISHED').length;
  const draftCount = jobReport.filter(j => j.status === 'DRAFT').length;
  const closedCount = jobReport.filter(j => j.status === 'CLOSED').length;

  const barChartData = [
    { label: 'Published', value: publishedCount, fill: '#2E7D32' },
    { label: 'Drafts', value: draftCount, fill: '#ED6C02' },
    { label: 'Closed', value: closedCount, fill: '#D32F2F' },
  ];

  const submittedCount = submissionReport.filter(s => s.status === 'SUBMITTED').length;
  const duplicateCount = duplicateReport.length;

  // Pie chart calculation
  const totalSubmissions = submittedCount + duplicateCount;
  const submittedPercentage = totalSubmissions > 0 ? Math.round((submittedCount / totalSubmissions) * 100) : 50;
  const duplicatePercentage = totalSubmissions > 0 ? Math.round((duplicateCount / totalSubmissions) * 100) : 50;

  return (
    <Box>
      {/* Page Header */}
      <Box display="flex" justifyContent="space-between" flexWrap="wrap" alignItems="center" mb={4} gap={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            System Analytics & Reports
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Real-time interactive HR recruitment and parsing pipeline performance diagrams.
          </Typography>
        </Box>

        <Box display="flex" gap={1.5} flexWrap="wrap">
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="time-select-label">Time Period</InputLabel>
            <Select
              labelId="time-select-label"
              value={timeframe}
              label="Time Period"
              onChange={(e) => setTimeframe(e.target.value)}
            >
              <MenuItem value="7DAYS">Past 7 Days</MenuItem>
              <MenuItem value="30DAYS">Past Month</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outlined" onClick={fetchReports}>
            Sync Data
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Export Options Grid */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2} display="flex" alignItems="center" gap={1}>
          <AssessmentIcon color="primary" /> Download Live Excel CSV Reports
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={4} md={2.4}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<DownloadIcon />} 
              onClick={() => handleExportCSV(vendorReport, 'Vendor_Performance_Report.csv')}
            >
              Vendors
            </Button>
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<DownloadIcon />} 
              onClick={() => handleExportCSV(jobReport, 'Job_Requisitions_Report.csv')}
            >
              Jobs
            </Button>
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<DownloadIcon />} 
              onClick={() => handleExportCSV(candidateReport, 'Candidate_Pool_Report.csv')}
            >
              Candidates
            </Button>
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<DownloadIcon />} 
              onClick={() => handleExportCSV(duplicateReport, 'Duplicate_Warnings_Report.csv')}
            >
              Duplicates
            </Button>
          </Grid>
          <Grid item xs={6} sm={4} md={2.4}>
            <Button 
              fullWidth 
              variant="outlined" 
              startIcon={<DownloadIcon />} 
              onClick={() => handleExportCSV(submissionReport, 'Submission_Pipeline_Report.csv')}
            >
              Submissions
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Reports Diagram Layout */}
      <Grid container spacing={3}>
        
        {/* Requisitions by Status (Bar Chart) */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Job distribution by Status
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={3}>
                Live counts of published, draft, and closed requisitions.
              </Typography>
              
              <Box display="flex" justifyContent="center" alignItems="center" sx={{ height: 260 }}>
                <svg width="100%" height="240" viewBox="0 0 400 240" style={{ maxWidth: 400 }}>
                  <line x1="50" y1="30" x2="350" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="50" y1="80" x2="350" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="50" y1="130" x2="350" y2="130" stroke="#f1f5f9" strokeWidth="1" />
                  <line x1="50" y1="180" x2="350" y2="180" stroke="#cbd5e1" strokeWidth="1.5" />
                  
                  {barChartData.map((bar, i) => {
                    const barWidth = 45;
                    const maxVal = Math.max(publishedCount, draftCount, closedCount, 1);
                    const barHeight = (bar.value / maxVal) * 120;
                    const x = 75 + i * 100;
                    const y = 180 - barHeight;
                    return (
                      <g key={i}>
                        <rect 
                          x={x} 
                          y={y} 
                          width={barWidth} 
                          height={barHeight} 
                          fill={bar.fill} 
                          rx="4"
                          style={{ transition: 'all 0.3s', cursor: 'pointer' }}
                        />
                        <text x={x + 22.5} y={y - 8} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#475569">
                          {bar.value}
                        </text>
                        <text x={x + 22.5} y="205" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b">
                          {bar.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Candidate funnel status percentage circle segments */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Submissions Verification Funnel
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={3}>
                Distribution comparing unique versus duplicate profile alerts.
              </Typography>

              <Grid container alignItems="center" spacing={2} sx={{ height: 260 }}>
                {/* SVG Gauge segments */}
                <Grid item xs={6} display="flex" justifyContent="center">
                  <svg width="160" height="160" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="transparent" stroke="#f1f5f9" strokeWidth="16" />
                    {/* Unique submissions slice */}
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="transparent"
                      stroke="#2E7D32"
                      strokeWidth="16"
                      strokeDasharray={`${(submittedPercentage / 100) * 314} 314`}
                      transform="rotate(-90 60 60)"
                    />
                    {/* Duplicate submissions slice */}
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="transparent"
                      stroke="#D32F2F"
                      strokeWidth="16"
                      strokeDasharray={`${(duplicatePercentage / 100) * 314} 314`}
                      strokeDashoffset={-((submittedPercentage / 100) * 314)}
                      transform="rotate(-90 60 60)"
                    />
                  </svg>
                </Grid>

                {/* Legend */}
                <Grid item xs={6}>
                  <Box display="flex" flexDirection="column" gap={1.5}>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: '#2E7D32' }} />
                      <Box>
                        <Typography variant="caption" fontWeight="bold" display="block">Submitted ({submittedPercentage}%)</Typography>
                        <Typography variant="caption" color="text.secondary">{submittedCount} Candidates</Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: '#D32F2F' }} />
                      <Box>
                        <Typography variant="caption" fontWeight="bold" display="block">Duplicates ({duplicatePercentage}%)</Typography>
                        <Typography variant="caption" color="text.secondary">{duplicateCount} Warnings</Typography>
                      </Box>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </Box>
  );
}
