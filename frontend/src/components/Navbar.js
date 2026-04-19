import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AccountCircleIcon  from '@mui/icons-material/AccountCircle';
import MenuIcon            from '@mui/icons-material/Menu';
import WarningAmberIcon    from '@mui/icons-material/WarningAmber';
import {
  AppBar, Toolbar, Typography, Button, IconButton,
  useMediaQuery, useTheme, Menu, MenuItem, Box,
} from '@mui/material';
import logo from '../assets/logo.png';

// ── Items de navegação ────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Home',          path: '/' },
  { label: 'Trabalhadores', path: '/trabalhadores' },
  { label: 'Materiais',     path: '/materiais' },
  { label: 'Avarias',       path: '/avarias'},
  { label: 'Calendário',    path: '/calendario' },
];

function Navbar() {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState(null);
  const isMenuOpen = Boolean(anchorEl);

  const handleMobileMenuOpen  = (e) => setAnchorEl(e.currentTarget);
  const handleMobileMenuClose = ()  => setAnchorEl(null);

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
      {NAV_ITEMS.map(item => (
        <MenuItem
          key={item.path}
          component={Link}
          to={item.path}
          onClick={handleMobileMenuClose}
        >
          {item.icon && item.icon}
          {item.label}
        </MenuItem>
      ))}
    </Menu>
  );

  return (
    <AppBar position="static">
      <Toolbar>
        {/* Logo */}
        <Box component={Link} to="/" sx={{ display: 'flex', alignItems: 'center', mr: 2, textDecoration: 'none' }}>
          <img src={logo} alt="Logo" style={{ height: 40 }} />
        </Box>

        {/* Título */}
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: 'inherit' }}>
          E-Clean
        </Typography>

        {/* Desktop — botões de navegação */}
        {!isMobile && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {NAV_ITEMS.map(item => (
              <Button
                key={item.path}
                color="inherit"
                component={Link}
                to={item.path}
                startIcon={item.icon || undefined}
                sx={{ textTransform: 'none' }}
              >
                {item.label}
              </Button>
            ))}
            <IconButton color="inherit" size="large">
              <AccountCircleIcon />
            </IconButton>
          </Box>
        )}

        {/* Mobile — hamburger */}
        {isMobile && (
          <>
            <IconButton
              size="large"
              aria-label="menu de navegação"
              aria-controls={menuId}
              aria-haspopup="true"
              onClick={handleMobileMenuOpen}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
            {renderMobileMenu}
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;