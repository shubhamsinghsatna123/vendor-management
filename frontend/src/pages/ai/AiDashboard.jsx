import React from 'react';
import { Container, Grid, Card, CardContent, CardActions, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

// Icons
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import DescriptionIcon from '@mui/icons-material/Description';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import PsychologyIcon from '@mui/icons-material/Psychology';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const AiDashboard = () => {
  const navigate = useNavigate();

  const aiModules = [
    {
      title: 'Resume Parser',
      description: 'Upload PDF/DOCX resumes to extract contact information, work experience, projects, education, and skills into clean, organized profiles.',
      icon: <DocumentScannerIcon sx={{ fontSize: 45, color: '#38bdf8' }} />,
      route: '/ai/resume-parser',
    },
    {
      title: 'Job Description Generator',
      description: 'Input job specifications like title, skills, experience, and benefits to generate custom, ATS-friendly job descriptions using AI.',
      icon: <DescriptionIcon sx={{ fontSize: 45, color: '#a78bfa' }} />,
      route: '/ai/jd-generator',
    },
    {
      title: 'Improve Job Description',
      description: 'Paste existing job descriptions to enhance formatting, resolve grammatical issues, improve readability, and boost ATS keyword scoring.',
      icon: <AutoFixHighIcon sx={{ fontSize: 45, color: '#34d399' }} />,
      route: '/ai/improve-jd',
    },
    {
      title: 'Skill Extractor',
      description: 'Analyze resumes or job descriptions to identify and categorize programming languages, frameworks, cloud tools, databases, and soft skills.',
      icon: <PsychologyIcon sx={{ fontSize: 45, color: '#fb7185' }} />,
      route: '/ai/skill-extractor',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 5, mb: 5 }}>
      <Box sx={{ mb: 5, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
          <AutoAwesomeIcon sx={{ color: '#38bdf8' }} /> VMS Enterprise AI Hub
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Power your recruitment pipelines with state-of-the-art AI parsing, extraction, and generation tools.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {aiModules.map((module, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'rgba(30, 41, 59, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.08)', transition: 'transform 0.2s, box-shadow 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 20px rgba(0, 0, 0, 0.3)', borderColor: 'rgba(255,255,255,0.15)' }, borderRadius: 3 }}>
              <CardContent sx={{ flexGrow: 1, p: 4 }}>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  {module.icon}
                  <Typography variant="h6" fontWeight="bold">
                    {module.title}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {module.description}
                </Typography>
              </CardContent>
              <CardActions sx={{ px: 4, pb: 4, pt: 0 }}>
                <Button variant="contained" color="primary" fullWidth onClick={() => navigate(module.route)} sx={{ py: 1, fontWeight: 'bold' }}>
                  Launch Module
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default AiDashboard;
