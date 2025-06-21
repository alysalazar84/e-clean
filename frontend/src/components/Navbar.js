import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import MenuIcon from '@mui/icons-material/Menu';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  useMediaQuery,
  useTheme,
  Menu,
  MenuItem,
  Box,
} from '@mui/material';
import logo from '../assets/logo.png';

function Navbar() {
  const theme = useTheme(); // <---- Añade esta línea para usar el tema
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState(null);
  const isMenuOpen = Boolean(anchorEl);

  const handleMobileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setAnchorEl(null);
  };

  const menuId = 'primary-search-account-menu-mobile';
  const renderMobileMenu = (
    <Menu
      anchorEl={anchorEl}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      id={menuId}
      keepMounted
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      open={isMenuOpen}
      onClose={handleMobileMenuClose}
    >
      <MenuItem component={Link} to="/" onClick={handleMobileMenuClose}>Estações</MenuItem>
      <MenuItem component={Link} to="/trabalhadores" onClick={handleMobileMenuClose}>Trabalhadores</MenuItem>
      <MenuItem component={Link} to="/materiais" onClick={handleMobileMenuClose}>Materiais</MenuItem>
      <MenuItem component={Link} to="/averias" onClick={handleMobileMenuClose}>Avarias</MenuItem>
      <MenuItem component={Link} to="/calendario" onClick={handleMobileMenuClose}>Calendário</MenuItem>
      <MenuItem component={Link} to="/perfil" onClick={handleMobileMenuClose}>Perfil</MenuItem>
    </Menu>
  );

  return (
    <AppBar position="static">
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.palette.primary.main }}> {/* Usa theme.palette.primary.main */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="Página Inicial"
            component={Link}
            to="/"
            sx={{ marginRight: 2 }}
          >
            <img src={logo} alt="Logotipo Esteticlean" style={{ height: 30 }} />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: '#FFFFFF' }}>
            Esteticlean
          </Typography>
        </Box>
        {isMobile ? (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              size="large"
              aria-label="Mostrar menu mobile"
              aria-controls={menuId}
              aria-haspopup="true"
              onClick={handleMobileMenuOpen}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Button color="inherit" component={Link} to="/trabalhadores" sx={{ mr: 2, color: '#FFFFFF' }}>
              Trabalhadores
            </Button>
            <Button color="inherit" component={Link} to="/materiais" sx={{ mr: 2, color: '#FFFFFF' }}>
              Materiais
            </Button>
            <Button color="inherit" component={Link} to="/averias" sx={{ mr: 2, color: '#FFFFFF' }}>
              Avarias
            </Button>
            <Button color="inherit" component={Link} to="/calendario" sx={{ mr: 2, color: '#FFFFFF' }}>
              Calendário
            </Button>
            <IconButton color="inherit" component={Link} to="/perfil" aria-label="Perfil">
              <AccountCircleIcon sx={{ color: '#FFFFFF' }} />
            </IconButton>
          </Box>
        )}
      </Toolbar>
      {renderMobileMenu}
    </AppBar>
  );
}

export default Navbar;