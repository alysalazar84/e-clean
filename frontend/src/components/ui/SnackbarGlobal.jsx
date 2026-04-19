// src/components/ui/SnackbarGlobal.jsx
import React from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert   from '@mui/material/Alert';

const SnackbarGlobal = ({ snackbar, onClose }) => (
  <Snackbar
    open={snackbar.open}
    autoHideDuration={4000}
    onClose={onClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
  >
    <Alert
      onClose={onClose}
      severity={snackbar.severity}
      variant="filled"
      sx={{ width: '100%', minWidth: 280 }}
    >
      {snackbar.mensaje}
    </Alert>
  </Snackbar>
);

export default SnackbarGlobal;