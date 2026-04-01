import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  CssBaseline,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Avatar,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu as MenuIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Dashboard as DashboardIcon,
  ShoppingCart as ShoppingCartIcon,
  Receipt as ReceiptIcon,
  Description as DescriptionIcon,
  Build as BuildIcon,
  Assignment as AssignmentIcon,
  LocalShipping as LocalShippingIcon,
  ExpandMore as ExpandMoreIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
  ChevronLeft as ChevronLeftIcon,
  PointOfSale as PointOfSaleIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';

const drawerWidth = 280;

const menuItems = [
  { text: 'Tableau de bord', icon: <DashboardIcon />, path: '/' },
  { text: 'Caisse', icon: <PointOfSaleIcon />, path: '/caisse' },
];

const ventesItems = [
  { text: 'Devis', icon: <AssignmentIcon />, path: '/devis' },
  { text: 'Commandes Client', icon: <ShoppingCartIcon />, path: '/commandes-client' },
  { text: 'Livraisons', icon: <LocalShippingIcon />, path: '/livraisons' },
  { text: 'Factures Client', icon: <ReceiptIcon />, path: '/factures-client' },
];

const achatsItems = [
  { text: 'Fournisseurs', icon: <BusinessIcon />, path: '/fournisseurs' },
  { text: 'Commandes Fournisseur', icon: <ShoppingCartIcon />, path: '/commandes-fournisseur' },
  { text: 'Réceptions', icon: <ReceiptIcon />, path: '/receptions' },
  { text: 'Factures Fournisseur', icon: <DescriptionIcon />, path: '/factures-fournisseur' },
];

const stockItems = [
  { text: 'Stock Article', icon: <InventoryIcon />, path: '/articles' },
  { text: 'Mouvement Stock', icon: <InventoryIcon />, path: '/mouvement-stock' },
  { text: 'Régularisation', icon: <InventoryIcon />, path: '/regularisation' },
];

const clientsItems = [
  { text: 'Clients', icon: <PeopleIcon />, path: '/clients' },
];

const adminItems = [
  { text: 'Données de Test', icon: <BuildIcon />, path: '/test-data' },
  { text: 'Configuration', icon: <SettingsIcon />, path: '/config' },
];

const allMenu = [...menuItems, ...ventesItems, ...achatsItems, ...stockItems, ...clientsItems, ...adminItems];

const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const location = useLocation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleLogoutClick = () => {
    setOpenLogoutDialog(true);
  };

  const handleConfirmLogout = () => {
    setOpenLogoutDialog(false);
    logout();
    navigate('/login');
  };

  const handleCancelLogout = () => {
    setOpenLogoutDialog(false);
  };

  const MenuItem = ({ item, index }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <ListItem disablePadding sx={{ mb: 0.5 }}>
        <ListItemButton
          component={Link}
          to={item.path}
          selected={location.pathname === item.path}
          onClick={() => isMobile && setMobileOpen(false)}
          sx={{
            borderRadius: 2,
            mx: 1,
            transition: 'all 0.3s ease',
            '&:hover': {
              background: 'rgba(79, 70, 229, 0.08)',
              transform: 'translateX(4px)',
            },
            '&.Mui-selected': {
              background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.15) 0%, rgba(124, 58, 237, 0.15) 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.2) 0%, rgba(124, 58, 237, 0.2) 100%)',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 44,
              color: location.pathname === item.path ? 'primary.main' : 'text.secondary',
              transition: 'color 0.3s ease',
            }}
          >
            {item.icon}
          </ListItemIcon>
          <ListItemText
            primary={item.text}
            primaryTypographyProps={{
              fontWeight: location.pathname === item.path ? 600 : 400,
              fontSize: '0.9rem',
            }}
          />
          {location.pathname === item.path && (
            <motion.div
              layoutId="activeIndicator"
              style={{
                position: 'absolute',
                left: 0,
                width: 4,
                height: 24,
                background: 'linear-gradient(180deg, #4f46e5 0%, #7c3aed 100%)',
                borderRadius: 4,
              }}
            />
          )}
        </ListItemButton>
      </ListItem>
    </motion.div>
  );

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          p: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <InventoryIcon sx={{ color: 'white', fontSize: 24 }} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Gestion Stock
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={handleDrawerToggle}>
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Box>
      <Divider sx={{ mx: 2, my: 1 }} />
      <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
        {menuItems.map((item, index) => (
          <MenuItem key={item.text} item={item} index={index} />
        ))}
        <Box sx={{ mt: 2 }}>
          <Accordion
            expanded={expanded === 'ventes'}
            onChange={handleAccordionChange('ventes')}
            sx={{
              boxShadow: 'none',
              background: 'transparent',
              '&:before': { display: 'none' },
              '& .MuiAccordionSummary-root': {
                minHeight: 48,
                px: 2,
                borderRadius: 2,
                margin: '0 12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(79, 70, 229, 0.04)',
                },
              },
              '& .MuiAccordionSummary-content': {
                margin: 0,
                alignItems: 'center',
              },
              '& .MuiAccordionDetails-root': {
                px: 1,
                pb: 1,
              },
            }}
          >
            <AccordionSummary
              expandIcon={
                <ExpandMoreIcon
                  sx={{
                    transform: expanded === 'ventes' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease',
                  }}
                />
              }
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography sx={{ fontWeight: 500, fontSize: '0.9rem' }}>Ventes</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
              {ventesItems.map((item, index) => (
                <MenuItem key={item.text} item={item} index={index + 2} />
              ))}
            </AccordionDetails>
          </Accordion>
          <Accordion
            expanded={expanded === 'achats'}
            onChange={handleAccordionChange('achats')}
            sx={{
              boxShadow: 'none',
              background: 'transparent',
              '&:before': { display: 'none' },
              '& .MuiAccordionSummary-root': {
                minHeight: 48,
                px: 2,
                borderRadius: 2,
                margin: '0 12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(79, 70, 229, 0.04)',
                },
              },
              '& .MuiAccordionSummary-content': {
                margin: 0,
                alignItems: 'center',
              },
            }}
          >
            <AccordionSummary
              expandIcon={
                <ExpandMoreIcon
                  sx={{
                    transform: expanded === 'achats' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease',
                  }}
                />
              }
            >
              <Typography sx={{ fontWeight: 500, fontSize: '0.9rem' }}>Achats</Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
              {achatsItems.map((item, index) => (
                <MenuItem key={item.text} item={item} index={index + 6} />
              ))}
            </AccordionDetails>
          </Accordion>
          <Accordion
            expanded={expanded === 'stock'}
            onChange={handleAccordionChange('stock')}
            sx={{
              boxShadow: 'none',
              background: 'transparent',
              '&:before': { display: 'none' },
              '& .MuiAccordionSummary-root': {
                minHeight: 48,
                px: 2,
                borderRadius: 2,
                margin: '0 12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(79, 70, 229, 0.04)',
                },
              },
              '& .MuiAccordionSummary-content': {
                margin: 0,
                alignItems: 'center',
              },
              '& .MuiAccordionDetails-root': {
                px: 1,
                pb: 1,
              },
            }}
          >
            <AccordionSummary
              expandIcon={
                <ExpandMoreIcon
                  sx={{
                    transform: expanded === 'stock' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease',
                  }}
                />
              }
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography sx={{ fontWeight: 500, fontSize: '0.9rem' }}>Stock</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
              {stockItems.map((item, index) => (
                <MenuItem key={item.text} item={item} index={index + 10} />
              ))}
            </AccordionDetails>
          </Accordion>
          <Accordion
            expanded={expanded === 'clients'}
            onChange={handleAccordionChange('clients')}
            sx={{
              boxShadow: 'none',
              background: 'transparent',
              '&:before': { display: 'none' },
              '& .MuiAccordionSummary-root': {
                minHeight: 48,
                px: 2,
                borderRadius: 2,
                margin: '0 12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(79, 70, 229, 0.04)',
                },
              },
              '& .MuiAccordionSummary-content': {
                margin: 0,
                alignItems: 'center',
              },
            }}
          >
            <AccordionSummary
              expandIcon={
                <ExpandMoreIcon
                  sx={{
                    transform: expanded === 'clients' ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease',
                  }}
                />
              }
            >
              <Typography sx={{ fontWeight: 500, fontSize: '0.9rem' }}>Clients</Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
              {clientsItems.map((item, index) => (
                <MenuItem key={item.text} item={item} index={index + 13} />
              ))}
            </AccordionDetails>
          </Accordion>
        </Box>
        {adminItems.map((item, index) => (
          <MenuItem key={item.text} item={item} index={index + 14} />
        ))}
      </Box>
      <Divider sx={{ mx: 2, my: 1 }} />
      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            p: 2,
            borderRadius: 3,
            background: 'rgba(79, 70, 229, 0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Avatar
            sx={{
              width: 40,
              height: 40,
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            {user?.username?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: 'text.primary' }}
              noWrap
            >
              {user?.username || 'Utilisateur'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Connecté
            </Typography>
          </Box>
          <IconButton
            onClick={handleLogoutClick}
            sx={{
              color: 'error.main',
              '&:hover': {
                background: 'rgba(239, 68, 68, 0.1)',
              },
            }}
          >
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        className="appbar-modern"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
        }}
      >
        <Toolbar>
          <IconButton
            color="primary"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ flexGrow: 1 }}
          >
            <Typography
              variant="h5"
              component="h1"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #1e293b 0%, #475569 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {allMenu.find(item => item.path === location.pathname)?.text || 'Gestion Stock'}
            </Typography>
          </motion.div>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Bonjour, <strong>{user?.username}</strong>
            </Typography>
            <Button
              variant="outlined"
              color="error"
              onClick={handleLogoutClick}
              startIcon={<LogoutIcon />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
              }}
            >
              Déconnexion
            </Button>
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
              borderRight: 'none',
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
              borderRight: '1px solid rgba(0, 0, 0, 0.05)',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
        }}
      >
        <Toolbar />
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          sx={{
            flex: 1,
            py: 2,
          }}
        >
          <AnimatePresence mode="wait">
            {children}
          </AnimatePresence>
        </Box>
        <Box
          component="footer"
          sx={{
            py: 2,
            px: 3,
            mt: 'auto',
            position: 'sticky',
            bottom: 0,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            borderTop: '1px solid rgba(0, 0, 0, 0.05)',
            zIndex: 1,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Gestion Stock. Tous droits réservés
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Développé par ERICA DONGMO
          </Typography>
        </Box>
      </Box>

      <Dialog
        open={openLogoutDialog}
        onClose={handleCancelLogout}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, pt: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
           <WarningIcon sx={{ color: '#ef4444', fontSize: 28 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Confirmation de déconnexion
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ px: 3 }}>
          <DialogContentText variant="body1" color="text.secondary" sx={{ py: 1 }}>
            Êtes-vous sûr de vouloir vous déconnecter ?
          </DialogContentText>
          <Typography variant="body2" color="text.secondary">
            Vous devrez vous reconnecter pour accéder à l'application.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 2 }}>
          <Button
            onClick={handleCancelLogout}
            variant="outlined"
            sx={{ borderRadius: 2, textTransform: 'none' }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleConfirmLogout}
            color="error"
            variant="contained"
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
              },
            }}
          >
            Me déconnecter
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Layout;
