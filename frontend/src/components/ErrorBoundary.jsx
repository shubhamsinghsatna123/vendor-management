import React, { Component } from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught rendering crash:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    // Navigate back to safe dashboard
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="60vh"
          p={3}
        >
          <Paper
            elevation={3}
            sx={{
              p: 4,
              maxWidth: 600,
              width: '100%',
              textAlign: 'center',
              borderRadius: 3,
              border: '1px solid rgba(229, 115, 115, 0.3)',
            }}
          >
            <ErrorOutlineIcon color="error" sx={{ fontSize: 56, mb: 1.5 }} />
            <Typography variant="h5" fontWeight={800} gutterBottom color="text.primary">
              Something went wrong
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              The page component encountered a runtime rendering exception.
            </Typography>
            {this.state.error && (
              <Box
                sx={{
                  bgcolor: 'action.hover',
                  p: 2,
                  borderRadius: 2,
                  mb: 3,
                  textAlign: 'left',
                  maxHeight: 180,
                  overflowY: 'auto',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  variant="caption"
                  component="pre"
                  sx={{
                    fontFamily: 'Consolas, Monaco, monospace',
                    color: 'error.main',
                    whiteSpace: 'pre-wrap',
                    fontSize: '0.75rem',
                  }}
                >
                  {this.state.error.stack || this.state.error.toString()}
                </Typography>
              </Box>
            )}
            <Button variant="contained" color="primary" onClick={this.handleReset} sx={{ px: 4 }}>
              Return to Dashboard
            </Button>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
