import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  InputBase,
  Badge,
  MenuItem,
  Menu,
  Box,
  Avatar,
  Tooltip,
  Divider,
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.black, 0.04),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.black, 0.07),
  },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(3),
    width: '380px',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: theme.palette.text.secondary,
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    fontSize: '0.875rem',
  },
}));

export default function Header({ handleSidebarToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Profile Menu Anchor
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  // Notification Menu Anchor
  const [notifAnchorEl, setNotifAnchorEl] = useState(null);

  // Live alerts states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchAlerts = async () => {
    if (!user) return;
    try {
      const countRes = await API.get('/api/notifications/unread-count');
      if (countRes.data?.success) {
        setUnreadCount(countRes.data.data);
      }
      const listRes = await API.get('/api/notifications');
      if (listRes.data?.success) {
        setNotifications(listRes.data.data.slice(0, 6)); // Display max 6 recent
      }
    } catch (err) {
      console.error('Failed to sync notification badges:', err);
    }
  };

  useEffect(() => {
    fetchAlerts();
    // Poll notifications every 45 seconds for a dynamic live portal feel
    const interval = setInterval(fetchAlerts, 45000);
    return () => clearInterval(interval);
  }, [user]);

  const handleProfileMenuOpen = (event) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null);
  };

  const handleNotifMenuOpen = (event) => {
    setNotifAnchorEl(event.currentTarget);
  };

  const handleNotifMenuClose = () => {
    setNotifAnchorEl(null);
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    logout();
    navigate('/login');
  };

  const handleSettingsClick = () => {
    handleProfileMenuClose();
    navigate('/settings');
  };

  const handleProfileClick = () => {
    handleProfileMenuClose();
    navigate('/profile');
  };

  const handleNotifItemClick = async (notif) => {
    handleNotifMenuClose();
    try {
      if (!notif.isRead) {
        await API.patch(`/api/notifications/${notif.id}/read`);
        fetchAlerts();
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
    navigate('/dashboard');
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, backgroundColor: '#ffffff', color: '#212121' }}>
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: '64px' }}>
        
        {/* Left Section: Menu Toggle + Logo */}
        <Box display="flex" alignItems="center">
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleSidebarToggle}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            noWrap
            component={Link}
            to="/dashboard"
            sx={{
              fontWeight: 800,
              textDecoration: 'none',
              color: 'primary.main',
              letterSpacing: '-0.5px',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <Box
              component="span"
              sx={{
                background: 'linear-gradient(135deg, #1976D2 0%, #1565C0 100%)',
                color: '#fff',
                px: 1.5,
                py: 0.5,
                borderRadius: '8px',
                fontSize: '0.95rem',
                fontWeight: 900,
              }}
            >
              VMS
            </Box>
            <Typography component="span" variant="subtitle1" sx={{ fontWeight: 700, color: 'secondary.main', fontSize: '0.95rem' }}>
              Enterprise
            </Typography>
          </Typography>

          {/* Search Bar */}
          {['SUPER_ADMIN', 'ADMIN', 'CLIENT_ADMIN', 'VENDOR_ADMIN', 'RECRUITER'].includes(user?.role) && (
            <Search>
              <SearchIconWrapper>
                <SearchIcon fontSize="small" />
              </SearchIconWrapper>
              <StyledInputBase
                placeholder="Search jobs, candidates, vendors..."
                inputProps={{ 'aria-label': 'search' }}
              />
            </Search>
          )}
        </Box>

        {/* Right Section: Icons & Profile */}
        <Box display="flex" alignItems="center" gap={1}>
          
          {/* AI Assistant */}
          {['SUPER_ADMIN', 'ADMIN', 'RECRUITER'].includes(user?.role) && (
            <Tooltip title="AI Assistant Chat">
              <IconButton color="inherit" onClick={() => navigate('/ai')} sx={{ color: 'primary.main' }}>
                <SmartToyIcon />
              </IconButton>
            </Tooltip>
          )}

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton color="inherit" onClick={handleNotifMenuOpen}>
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Settings */}
          {['SUPER_ADMIN', 'ADMIN'].includes(user?.role) && (
            <Tooltip title="Settings">
              <IconButton color="inherit" onClick={() => navigate('/settings')}>
                <SettingsIcon />
              </IconButton>
            </Tooltip>
          )}

          <Divider orientation="vertical" flexItem sx={{ mx: 1, my: 1.5 }} />

          {/* Profile User Avatar */}
          <Box display="flex" alignItems="center" gap={1} onClick={handleProfileMenuOpen} sx={{ cursor: 'pointer' }}>
            <Avatar 
              sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.95rem', fontWeight: 'bold' }}
            >
              {user ? user.username.substring(0, 2).toUpperCase() : 'US'}
            </Avatar>
            <Box display={{ xs: 'none', md: 'block' }} textAlign="left">
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.1 }}>
                {user ? user.username : 'Guest User'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                {user ? user.role : 'Guest'}
              </Typography>
            </Box>
          </Box>

        </Box>
      </Toolbar>

      {/* Notifications Dropdown Menu */}
      <Menu
        anchorEl={notifAnchorEl}
        open={Boolean(notifAnchorEl)}
        onClose={handleNotifMenuClose}
        PaperProps={{
          sx: {
            mt: 1.5,
            width: 320,
            maxHeight: 400,
            borderRadius: 2,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            border: '1px solid rgba(0,0,0,0.06)',
            py: 0,
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ p: 2, bgcolor: 'background.default', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Notifications</Typography>
        </Box>
        {notifications.length === 0 ? (
          <Box py={3} textAlign="center" color="text.secondary" fontSize="0.875rem">No notifications alerts.</Box>
        ) : (
          notifications.map((notif) => (
            <MenuItem 
              key={notif.id} 
              onClick={() => handleNotifItemClick(notif)} 
              sx={{ 
                py: 1.5, 
                borderBottom: '1px solid rgba(0,0,0,0.04)',
                whiteSpace: 'normal',
                opacity: notif.isRead ? 0.6 : 1
              }}
            >
              <Box display="flex" flexDirection="column">
                <Typography variant="body2" sx={{ fontWeight: notif.isRead ? 'normal' : 'bold' }}>{notif.title}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5 }}>{notif.message}</Typography>
              </Box>
            </MenuItem>
          ))
        )}
      </Menu>

      {/* Profile Dropdown Menu */}
      <Menu
        anchorEl={profileAnchorEl}
        open={Boolean(profileAnchorEl)}
        onClose={handleProfileMenuClose}
        PaperProps={{
          sx: {
            mt: 1.5,
            width: 200,
            borderRadius: 2,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            border: '1px solid rgba(0,0,0,0.06)',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleProfileClick}>
          <AccountCircleIcon fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} /> My Profile
        </MenuItem>
        <MenuItem onClick={handleSettingsClick}>
          <SettingsIcon fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} /> Settings
        </MenuItem>
        <Divider sx={{ my: 1 }} />
        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
          <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} /> Sign Out
        </MenuItem>
      </Menu>

    </AppBar>
  );
}
