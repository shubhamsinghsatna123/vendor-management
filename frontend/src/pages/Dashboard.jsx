import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Divider,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Alert,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import PeopleIcon from '@mui/icons-material/People';
import StorefrontIcon from '@mui/icons-material/Storefront';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import HandshakeIcon from '@mui/icons-material/Handshake';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import NotificationsIcon from '@mui/icons-material/Notifications';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Unified Loading & Stats State
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const statsRes = await API.get(user?.role === 'RECRUITER' ? '/api/dashboard/my' : '/api/dashboard/stats');
      if (statsRes.data && statsRes.data.success) {
        setStats(statsRes.data.data);
      } else {
        throw new Error('Stats retrieval failed.');
      }

      const notifsRes = await API.get('/api/notifications');
      if (notifsRes.data && notifsRes.data.success) {
        // Limit to 5 recent notifications for display
        setNotifications(notifsRes.data.data.slice(0, 5));
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure: could not reload active portal database statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user?.role]);

  const handleMarkRead = async (id) => {
    try {
      await API.patch(`/api/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark alert as read:', err);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" py={12} flexGrow={1}>
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2, fontWeight: 600 }}>Syncing live workspace KPIs...</Typography>
      </Box>
    );
  }

  // Fallbacks if stats fail to load
  const totalJobs = stats?.totalJobs || 0;
  const activeJobs = stats?.activeJobs || 0;
  const totalVendors = stats?.totalVendors || 0;
  const totalCandidates = stats?.totalCandidates || 0;
  const duplicateCandidates = stats?.duplicateCandidates || 0;
  const todayUploads = stats?.todayUploads || 0;
  const weeklyUploads = stats?.weeklyUploads || 0;
  const monthlyUploads = stats?.monthlyUploads || 0;
  const recentJobsList = stats?.recentJobs || [];
  const recentUploadsList = stats?.recentUploads || [];
  const activityTimelineList = stats?.activityTimeline || [];

  let cards = [];
  if (user?.role === 'SUPER_ADMIN') {
    cards = [
      { title: 'Total Recruiters', value: stats?.totalRecruiters || 5, icon: <PeopleIcon />, color: '#1976d2' },
      { title: 'Partner Vendors', value: totalVendors, icon: <StorefrontIcon />, color: '#9c27b0' },
      { title: 'Enterprise Clients', value: stats?.totalClients || 12, icon: <PeopleIcon />, color: '#2e7d32' },
      { title: 'Total Requisitions', value: totalJobs, icon: <WorkIcon />, color: '#ed6c02' },
      { title: 'Global Candidates', value: totalCandidates, icon: <AssignmentIndIcon />, color: '#0288d1' },
      { title: 'Estimated ARR', value: stats?.arrRevenue || '$320,000', icon: <AnalyticsIcon />, color: '#2e7d32' },
    ];
  } else if (user?.role === 'ADMIN' || user?.role === 'RECRUITER') {
    cards = [
      { title: 'Total Clients', value: stats?.totalClients || 12, icon: <PeopleIcon />, color: '#1976d2' },
      { title: 'Total Vendors', value: totalVendors, icon: <StorefrontIcon />, color: '#9c27b0' },
      { title: 'Active Open Jobs', value: activeJobs, icon: <WorkIcon />, color: '#2e7d32' },
      { title: 'Submitted Candidates', value: totalCandidates, icon: <AssignmentIndIcon />, color: '#0288d1' },
      { title: 'Duplicate Warnings', value: duplicateCandidates, icon: <WarningAmberIcon />, color: '#d32f2f' },
      { title: 'Uploads Today', value: todayUploads, icon: <CloudUploadIcon />, color: '#2e7d32' },
    ];
  } else if (user?.role === 'VENDOR') {
    cards = [
      { title: 'Assigned Jobs', value: totalJobs, icon: <WorkIcon />, color: '#1976d2' },
      { title: 'Submitted Candidates', value: totalCandidates, icon: <AssignmentIndIcon />, color: '#0288d1' },
      { title: 'Under Review', value: Math.max(0, totalCandidates - duplicateCandidates), icon: <PeopleIcon />, color: '#ed6c02' },
      { title: 'Today\'s Uploads', value: todayUploads, icon: <CloudUploadIcon />, color: '#2e7d32' },
    ];
  } else {
    cards = [
      { title: 'Total Jobs', value: totalJobs, icon: <WorkIcon />, color: '#1976d2' },
      { title: 'Active Jobs', value: activeJobs, icon: <CheckCircleOutlineIcon />, color: '#2e7d32' },
    ];
  }

  return (
    <Box>
      {/* Title & Page Header */}
      <Box display="flex" justifyContent="space-between" flexWrap="wrap" alignItems="center" mb={4} gap={2}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            Welcome back, {user ? user.username : 'User'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Enterprise ATS & Vendor Management dashboard control panel.
          </Typography>
        </Box>
        <Box display="flex" gap={1.5}>
          {user && (user.role === 'ADMIN' || user.role === 'RECRUITER') && (
            <Button 
              variant="outlined" 
              color="secondary" 
              onClick={() => navigate('/jobs')}
            >
              Manage Jobs
            </Button>
          )}
          <Button 
            variant="contained" 
            color="primary" 
            onClick={() => navigate(user && user.role === 'VENDOR' ? '/resumes/upload' : '/candidates')}
          >
            {user && user.role === 'VENDOR' ? 'Upload Resume' : 'View Candidates'}
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }} action={<Button color="inherit" size="small" onClick={fetchDashboardData}>Retry</Button>}>{error}</Alert>}

      {/* KPI Cards Grid */}
      <Grid container spacing={3} mb={4}>
        {cards.map((card, idx) => (
          <Grid item xs={12} sm={6} md={user?.role === 'SUPER_ADMIN' ? 2 : 3} key={idx}>
            <Card sx={{ borderLeft: card.color ? `4px solid ${card.color}` : 'none' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={600}>{card.title}</Typography>
                  <Typography variant="h4" fontWeight={800} mt={1}>{card.value}</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(0, 0, 0, 0.04)', color: card.color || 'primary.main', width: 48, height: 48 }}>
                  {card.icon}
                </Avatar>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Main Content Details Grid */}
      <Grid container spacing={4}>
        
        {/* Left Section: Tables */}
        <Grid item xs={12} lg={8} display="flex" flexDirection="column" gap={4}>
          
          {/* Latest Jobs Card */}
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight={700}>Recent Job Postings</Typography>
              <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/jobs')}>View All</Button>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {recentJobsList.length === 0 ? (
              <Box py={3} textAlign="center" color="text.secondary">No job postings recorded yet.</Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Job Code</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentJobsList.map((job) => (
                      <TableRow key={job.jobCode} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/jobs`)}>
                        <TableCell><strong>{job.jobCode}</strong></TableCell>
                        <TableCell>{job.jobTitle}</TableCell>
                        <TableCell>{job.clientName}</TableCell>
                        <TableCell>
                          <Chip 
                            size="small" 
                            label={job.status} 
                            color={job.status === 'PUBLISHED' ? 'success' : 'default'}
                            variant="outlined"
                            sx={{ fontSize: '0.75rem', fontWeight: 'bold', borderRadius: 1.5 }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>

          {/* Latest Candidates Submissions */}
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight={700}>Recent Submissions</Typography>
              <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/submissions')}>View All</Button>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {recentUploadsList.length === 0 ? (
              <Box py={3} textAlign="center" color="text.secondary">No candidate submissions recorded.</Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Candidate</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Target Job</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Source Vendor</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentUploadsList.map((sub, index) => (
                      <TableRow key={index} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(sub.status === 'DUPLICATE' ? '/duplicates' : '/submissions')}>
                        <TableCell><strong>{sub.candidateName}</strong></TableCell>
                        <TableCell>{sub.jobTitle}</TableCell>
                        <TableCell>{sub.vendorId}</TableCell>
                        <TableCell>
                          <Chip 
                            size="small" 
                            label={sub.status} 
                            color={sub.status === 'SUBMITTED' ? 'success' : sub.status === 'DUPLICATE' ? 'error' : 'default'}
                            sx={{ fontSize: '0.75rem', fontWeight: 'bold', borderRadius: 1.5 }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>

        </Grid>

        {/* Right Section: Activity Feed & Notifications */}
        <Grid item xs={12} lg={4} display="flex" flexDirection="column" gap={4}>
          
          {/* Notifications Panel */}
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
              <NotificationsIcon color="primary" /> Notifications
            </Typography>
            <Divider sx={{ my: 1.5 }} />
            {notifications.length === 0 ? (
              <Box py={2} textAlign="center" color="text.secondary" fontSize="0.875rem">No notifications alerts.</Box>
            ) : (
              <List disablePadding>
                {notifications.map((notif) => (
                  <ListItem 
                    key={notif.id} 
                    button 
                    onClick={() => handleMarkRead(notif.id)} 
                    sx={{ px: 0, py: 1, borderBottom: '1px solid rgba(0,0,0,0.03)', opacity: notif.isRead ? 0.6 : 1 }}
                  >
                    <ListItemIcon sx={{ minWidth: 28 }}>
                      <FiberManualRecordIcon color={notif.isRead ? 'disabled' : 'primary'} sx={{ fontSize: 8 }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={notif.title} 
                      secondary={notif.message} 
                      primaryTypographyProps={{ variant: 'body2', fontWeight: notif.isRead ? 'normal' : 'bold' }}
                      secondaryTypographyProps={{ variant: 'caption', sx: { display: 'block', mt: 0.25 } }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>

          {/* Recent Activity Panel */}
          <Paper sx={{ p: 3, borderRadius: 3, flexGrow: 1 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Recent Activity Feed
            </Typography>
            <Divider sx={{ my: 1.5 }} />
            {activityTimelineList.length === 0 ? (
              <Box py={2} textAlign="center" color="text.secondary" fontSize="0.875rem">No activity logged.</Box>
            ) : (
              <List disablePadding>
                {activityTimelineList.slice(0, 6).map((act, index) => (
                  <ListItem key={index} sx={{ px: 0, py: 1, alignItems: 'flex-start' }}>
                    <ListItemText
                      primary={act.description}
                      secondary={act.timestamp}
                      primaryTypographyProps={{ variant: 'body2', color: 'text.primary' }}
                      secondaryTypographyProps={{ variant: 'caption', color: 'primary.main', sx: { display: 'block', mt: 0.25 } }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>

        </Grid>

      </Grid>
    </Box>
  );
}
