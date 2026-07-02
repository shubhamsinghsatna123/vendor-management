import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Switch,
  FormControlLabel,
  Grid,
  Button,
  Snackbar,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsIcon from '@mui/icons-material/Notifications';

export default function SettingsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [duplicateNotify, setDuplicateNotify] = useState(true);
  const [toastOpen, setToastOpen] = useState(false);

  const handleSaveSettings = () => {
    setToastOpen(true);
  };

  return (
    <Box maxWidth="md" sx={{ mx: 'auto', py: 4 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.5px' }}>
        Portal Configuration Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Configure notification preferences and client rules.
      </Typography>

      <Paper sx={{ p: 4, borderRadius: 3, mb: 4 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
          <NotificationsIcon color="primary" /> Email Notifications
        </Typography>
        <Divider sx={{ my: 1.5 }} />

        <Grid container spacing={2} mt={1}>
          <Grid item xs={12}>
            <FormControlLabel
              control={<Switch checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} color="primary" />}
              label={
                <Box>
                  <Typography variant="body2" fontWeight={600}>Requisition Status Alerts</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">Receive emails whenever draft JDs are published.</Typography>
                </Box>
              }
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={<Switch checked={duplicateNotify} onChange={(e) => setDuplicateNotify(e.target.checked)} color="primary" />}
              label={
                <Box>
                  <Typography variant="body2" fontWeight={600}>Duplicate Profile Flag Alerts</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">Alert vendors and managers immediately on identical candidate details match.</Typography>
                </Box>
              }
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 4, borderRadius: 3, mb: 4 }}>
        <Typography variant="subtitle1" fontWeight={700} gutterBottom display="flex" alignItems="center" gap={1}>
          <SettingsIcon color="primary" /> Platform Theme Settings
        </Typography>
        <Divider sx={{ my: 1.5 }} />
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
          Current Theme Scope: <strong>White & Light Gray Enterprise UI Theme</strong>. Dark mode transitions are managed via standard OS system parameters.
        </Typography>
      </Paper>

      <Box display="flex" justifyContent="flex-end">
        <Button variant="contained" size="large" onClick={handleSaveSettings}>
          Save Configuration
        </Button>
      </Box>

      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        message="Settings updated successfully."
      />
    </Box>
  );
}
