import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Box,
  Typography,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupIcon from '@mui/icons-material/Group';
import WorkIcon from '@mui/icons-material/Work';
import PersonIcon from '@mui/icons-material/Person';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import WarningIcon from '@mui/icons-material/Warning';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SettingsIcon from '@mui/icons-material/Settings';

const DRAWER_WIDTH = 260;

export default function Sidebar({ open, variant = 'permanent' }) {
  const { user } = useAuth();
  const location = useLocation();

  let menuItems = [];

  if (user?.role === 'SUPER_ADMIN') {
    menuItems = [
      {
        text: 'Dashboard',
        icon: <DashboardIcon fontSize="small" />,
        path: '/dashboard',
      },
      {
        text: 'Admin Management',
        icon: <GroupIcon fontSize="small" />,
        path: '/admins',
      },
      {
        text: 'Recruiter Management',
        icon: <GroupIcon fontSize="small" />,
        path: '/recruiters',
      },
      {
        text: 'System Settings',
        icon: <SettingsIcon fontSize="small" />,
        path: '/settings',
      },
      {
        text: 'Reports',
        icon: <AssessmentIcon fontSize="small" />,
        path: '/reports',
      },
      {
        text: 'Profile',
        icon: <PersonIcon fontSize="small" />,
        path: '/profile',
      },
    ];
  } else if (user?.role === 'ADMIN') {
    menuItems = [
      {
        text: 'Dashboard',
        icon: <DashboardIcon fontSize="small" />,
        path: '/dashboard',
      },
      {
        text: 'Admin Management',
        icon: <GroupIcon fontSize="small" />,
        path: '/admins',
      },
      {
        text: 'Recruiter Management',
        icon: <GroupIcon fontSize="small" />,
        path: '/recruiters',
      },
      {
        text: 'Vendor Management',
        icon: <GroupIcon fontSize="small" />,
        path: '/vendors',
      },
      {
        text: 'Jobs / Positions',
        icon: <WorkIcon fontSize="small" />,
        path: '/jobs',
      },
      {
        text: 'Candidate Pool',
        icon: <PersonIcon fontSize="small" />,
        path: '/candidates',
      },
      {
        text: 'Submissions Workspace',
        icon: <FileCopyIcon fontSize="small" />,
        path: '/submissions',
      },
      {
        text: 'Reports & Exports',
        icon: <AssessmentIcon fontSize="small" />,
        path: '/reports',
      },
      {
        text: 'System Settings',
        icon: <SettingsIcon fontSize="small" />,
        path: '/settings',
      },
      {
        text: 'Profile Settings',
        icon: <PersonIcon fontSize="small" />,
        path: '/profile',
      },
    ];
  } else if (user?.role === 'CLIENT_ADMIN') {
    menuItems = [
      {
        text: 'Dashboard',
        icon: <DashboardIcon fontSize="small" />,
        path: '/dashboard',
      },
      {
        text: 'Jobs / Positions',
        icon: <WorkIcon fontSize="small" />,
        path: '/jobs',
      },
      {
        text: 'Candidate Pool',
        icon: <PersonIcon fontSize="small" />,
        path: '/candidates',
      },
      {
        text: 'Reports & Exports',
        icon: <AssessmentIcon fontSize="small" />,
        path: '/reports',
      },
      {
        text: 'Profile Settings',
        icon: <PersonIcon fontSize="small" />,
        path: '/profile',
      },
    ];
  } else if (user?.role === 'VENDOR_ADMIN') {
    menuItems = [
      {
        text: 'Dashboard',
        icon: <DashboardIcon fontSize="small" />,
        path: '/dashboard',
      },
      {
        text: 'Recruiter Management',
        icon: <GroupIcon fontSize="small" />,
        path: '/recruiters',
      },
      {
        text: 'Assigned Jobs',
        icon: <WorkIcon fontSize="small" />,
        path: '/jobs',
      },
      {
        text: 'Submit Candidate',
        icon: <CloudUploadIcon fontSize="small" />,
        path: '/resumes/upload',
      },
      {
        text: 'My Submissions',
        icon: <FileCopyIcon fontSize="small" />,
        path: '/submissions',
      },
      {
        text: 'Company Profile',
        icon: <PersonIcon fontSize="small" />,
        path: '/profile',
      },
    ];
  } else if (user?.role === 'RECRUITER') {
    menuItems = [
      {
        text: 'Dashboard',
        icon: <DashboardIcon fontSize="small" />,
        path: '/dashboard',
      },
      {
        text: 'Vendor Management',
        icon: <GroupIcon fontSize="small" />,
        path: '/vendors',
      },
      {
        text: 'Jobs / Positions',
        icon: <WorkIcon fontSize="small" />,
        path: '/jobs',
      },
      {
        text: 'Candidate Pool',
        icon: <PersonIcon fontSize="small" />,
        path: '/candidates',
      },
      {
        text: 'Resume AI Parser',
        icon: <CloudUploadIcon fontSize="small" />,
        path: '/ai/resume-parser',
      },
      {
        text: 'Submissions Workspace',
        icon: <FileCopyIcon fontSize="small" />,
        path: '/submissions',
      },
      {
        text: 'Duplicate Warnings',
        icon: <WarningIcon fontSize="small" />,
        path: '/duplicates',
      },
      {
        text: 'Reports & Exports',
        icon: <AssessmentIcon fontSize="small" />,
        path: '/reports',
      },
      {
        text: 'Profile Settings',
        icon: <PersonIcon fontSize="small" />,
        path: '/profile',
      },
    ];
  } else if (user?.role === 'CLIENT_USER') {
    menuItems = [
      {
        text: 'Dashboard',
        icon: <DashboardIcon fontSize="small" />,
        path: '/dashboard',
      },
      {
        text: 'Jobs / Positions',
        icon: <WorkIcon fontSize="small" />,
        path: '/jobs',
      },
      {
        text: 'Profile Settings',
        icon: <PersonIcon fontSize="small" />,
        path: '/profile',
      },
    ];
  } else {
    menuItems = [
      {
        text: 'Dashboard',
        icon: <DashboardIcon fontSize="small" />,
        path: '/dashboard',
      },
      {
        text: 'Profile Settings',
        icon: <PersonIcon fontSize="small" />,
        path: '/profile',
      },
    ];
  }

  const filteredItems = menuItems;

  return (
    <Drawer
      variant={variant}
      open={open}
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          backgroundColor: '#ffffff',
          borderRight: '1px solid rgba(0, 0, 0, 0.08)',
          boxShadow: 'none',
        },
      }}
    >
      <Toolbar />
      <Box sx={{ overflow: 'auto', mt: 2 }}>
        
        {/* User Scope / Section tag */}
        <Box sx={{ px: 3, mb: 2 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Portal Menu
          </Typography>
        </Box>

        <List sx={{ px: 1.5 }}>
          {filteredItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItemButton
                key={item.text}
                component={Link}
                to={item.path}
                sx={{
                  borderRadius: '8px',
                  mb: 0.5,
                  py: 1.25,
                  backgroundColor: isActive ? 'rgba(25, 118, 210, 0.06)' : 'transparent',
                  color: isActive ? 'primary.main' : 'text.primary',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                  transition: 'all 0.2s',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive ? 'primary.main' : 'secondary.main',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 600 : 500,
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
}
