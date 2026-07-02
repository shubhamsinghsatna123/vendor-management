import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Box, CssBaseline, useMediaQuery, useTheme } from '@mui/material';
import Header from './Header';
import Sidebar from './Sidebar';

export default function AppLayout({ children }) {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  
  // Collapse sidebar control state
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'background.default' }}>
      <CssBaseline />
      
      {/* Top Header */}
      <Header handleSidebarToggle={handleSidebarToggle} />

      {/* Collapsible Left Sidebar */}
      <Sidebar 
        open={sidebarOpen} 
        variant={isMobile ? 'temporary' : 'permanent'} 
        onClose={isMobile ? handleSidebarToggle : undefined} 
      />

      {/* Main Content Pane */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3, md: 4 },
          width: { md: `calc(100% - ${sidebarOpen ? 260 : 0}px)` },
          transition: muiTheme.transitions.create(['margin', 'width'], {
            easing: muiTheme.transitions.easing.sharp,
            duration: muiTheme.transitions.duration.leavingScreen,
          }),
          mt: '64px', // Offset for Fixed Header Height
        }}
      >
        {children || <Outlet />}
      </Box>
    </Box>
  );
}
