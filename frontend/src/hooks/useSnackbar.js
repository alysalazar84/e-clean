// src/hooks/useSnackbar.js
import { useState, useCallback } from 'react';

const DURACION_DEFAULT = 4000;

export const useSnackbar = () => {
  const [snackbar, setSnackbar] = useState({
    open:     false,
    mensaje:  '',
    severity: 'success', // 'success' | 'error' | 'warning' | 'info'
  });

  const mostrar = useCallback((mensaje, severity = 'success') => {
    setSnackbar({ open: true, mensaje, severity });
  }, []);

  const cerrar = useCallback(() => {
    setSnackbar(prev => ({ ...prev, open: false }));
  }, []);

  return { snackbar, mostrar, cerrar };
};