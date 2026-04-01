import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, TextField, Button, Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Alert, Grid, Card, CardContent, FormControl, InputLabel, Select, MenuItem, Checkbox, ListItemText, Chip,
} from '@mui/material';
import { motion } from 'framer-motion';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, CloudUpload as UploadIcon, CloudDownload as DownloadIcon } from '@mui/icons-material';
import { typeArticleApi, uniteMesureApi } from '../services/ApiService';

const PERMISSIONS_LIST = [
  { id: 'admin', label: 'Administrateur', description: 'Accès complet à toutes les fonctionnalités' },
  { id: 'gestion_stock', label: 'Gestion Stock', description: 'Consulter et modifier le stock' },
  { id: 'gestion_articles', label: 'Gestion Articles', description: 'Créer, modifier, supprimer des articles' },
  { id: 'gestion_clients', label: 'Gestion Clients', description: 'Gérer les clients' },
  { id: 'gestion_fournisseurs', label: 'Gestion Fournisseurs', description: 'Gérer les fournisseurs' },
  { id: 'caisse', label: 'Caisse', description: 'Accès au module caisse' },
  { id: 'facturation', label: 'Facturation', description: 'Créer et modifier les factures' },
  { id: 'rapports', label: 'Rapports', description: 'Consulter les rapports et statistiques' },
  { id: 'config', label: 'Configuration', description: 'Modifier les paramètres' },
];

const Config = () => {
  const [tabValue, setTabValue] = useState(0);
  const [settings, setSettings] = useState({
    theme: 'light',
    language: 'fr',
    defaultAlertThreshold: 10,
    enableNotifications: true,
    appName: 'Gestion Stock Parfumerie',
    appEditor: 'Mon Éditeur',
    appVersion: '1.0.0',
    currency: 'FCFA',
    logo: '',
  });
  const [saved, setSaved] = useState(false);
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ username: '', password: '', role: 'user', permissions: [] });
  const [userError, setUserError] = useState('');
  const [unites, setUnites] = useState([]);
  const [typesArticle, setTypesArticle] = useState([]);
  const [modesPaiement, setModesPaiement] = useState(['Espèces', 'Carte', 'Virement']);
  const [familles, setFamilles] = useState(['Parfums', 'Cosmétiques']);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, item: null, type: '', deleteFunc: null });
  const [backupStatus, setBackupStatus] = useState({ type: '', message: '' });
  const [newUnite, setNewUnite] = useState('');
  const [newTypeArticle, setNewTypeArticle] = useState('');
  const [newModePaiement, setNewModePaiement] = useState('');
  const [newFamille, setNewFamille] = useState('');

  useEffect(() => {
    const storedSettings = localStorage.getItem('appSettings');
    if (storedSettings) {
      setSettings(JSON.parse(storedSettings));
    }
    loadUsers();
    loadUnites();
    loadTypesArticle();
  }, []);

  const loadUsers = () => {
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    setUsers(storedUsers);
  };

  const loadUnites = async () => {
    try {
      const data = await uniteMesureApi.getAll();
      setUnites(data);
    } catch (err) {
      console.error('Erreur chargement unites:', err);
    }
  };

  const loadTypesArticle = async () => {
    try {
      const data = await typeArticleApi.getAll();
      setTypesArticle(data);
    } catch (err) {
      console.error('Erreur chargement types:', err);
    }
  };

  const loadModesPaiement = () => {
    const stored = JSON.parse(localStorage.getItem('modesPaiement') || '["Espèces", "Carte", "Virement"]');
    setModesPaiement(stored);
  };

  const loadFamilles = () => {
    const stored = JSON.parse(localStorage.getItem('familles') || '["Parfums", "Cosmétiques"]');
    setFamilles(stored);
  };

  const addItem = (storageKey, value, setFunction, loadFunction, setNewValue) => {
    if (!value || value.trim() === '') return;
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!stored.includes(value)) {
      const updated = [...stored, value];
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setFunction(updated);
      if (loadFunction) loadFunction();
      if (setNewValue) setNewValue('');
    }
  };

  const deleteItem = (storageKey, item, setFunction, loadFunction) => {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const updated = stored.filter(i => i !== item);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    setFunction(updated);
    if (loadFunction) loadFunction();
  };

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSettings(prev => ({ ...prev, logo: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteClick = (item, type, deleteFunc) => {
    setConfirmDelete({ open: true, item, type, deleteFunc });
  };

  const handleConfirmDelete = () => {
    confirmDelete.deleteFunc(confirmDelete.item);
    setConfirmDelete({ open: false, item: null, type: '', deleteFunc: null });
  };

  const handleOpen = (user = null) => {
    setEditingUser(user);
    if (user) {
      setForm({ username: user.username, password: '', role: user.role || 'user', permissions: user.permissions || [] });
    } else {
      setForm({ username: '', password: '', role: 'user', permissions: [] });
    }
    setOpen(true);
    setUserError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingUser(null);
    setForm({ username: '', password: '', role: 'user', permissions: [] });
  };

  const handleSaveUser = () => {
    if (!form.username) {
      setUserError('Le nom d\'utilisateur est requis');
      return;
    }
    if (!editingUser && !form.password) {
      setUserError('Le mot de passe est requis pour un nouvel utilisateur');
      return;
    }
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    if (editingUser) {
      const index = storedUsers.findIndex(u => u.username === editingUser.username);
      if (index !== -1) {
        storedUsers[index] = { 
          username: form.username, 
          password: form.password || editingUser.password,
          role: form.role,
          permissions: form.role === 'admin' ? PERMISSIONS_LIST.map(p => p.id) : form.permissions
        };
      }
    } else {
      const existing = storedUsers.find(u => u.username === form.username);
      if (existing) {
        setUserError('Utilisateur déjà existant');
        return;
      }
      storedUsers.push({ 
        username: form.username, 
        password: form.password,
        role: form.role,
        permissions: form.role === 'admin' ? PERMISSIONS_LIST.map(p => p.id) : form.permissions
      });
    }
    localStorage.setItem('users', JSON.stringify(storedUsers));
    loadUsers();
    handleClose();
  };

  const handleDeleteUser = (username) => {
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const filtered = storedUsers.filter(u => u.username !== username);
    localStorage.setItem('users', JSON.stringify(filtered));
    loadUsers();
  };

  const addTypeArticle = async () => {
    if (newTypeArticle.trim()) {
      try {
        await typeArticleApi.create({ nom: newTypeArticle });
        await loadTypesArticle();
        setNewTypeArticle('');
      } catch (err) {
        console.error('Erreur ajout type:', err);
      }
    }
  };

  const deleteTypeArticle = async (id) => {
    try {
      await typeArticleApi.delete(id);
      await loadTypesArticle();
    } catch (err) {
      console.error('Erreur suppression type:', err);
    }
  };

  const addUnite = async () => {
    if (newUnite.trim()) {
      try {
        await uniteMesureApi.create({ nom: newUnite });
        await loadUnites();
        setNewUnite('');
      } catch (err) {
        console.error('Erreur ajout unite:', err);
      }
    }
  };

  const deleteUnite = async (id) => {
    try {
      await uniteMesureApi.delete(id);
      await loadUnites();
    } catch (err) {
      console.error('Erreur suppression unite:', err);
    }
  };

  const handleBackup = () => {
    window.open('http://localhost:5000/api/articles/valorisation', '_blank');
  };

  return (
    <Container maxWidth="lg">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
          Configuration
        </Typography>
      </motion.div>

      {backupStatus.message && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Alert severity={backupStatus.type} sx={{ mb: 3 }}>
            {backupStatus.message}
          </Alert>
        </motion.div>
      )}

      <Paper sx={{ borderRadius: 3, mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Général" />
          <Tab label="Utilisateurs & Permissions" />
          <Tab label="Paramètres" />
          <Tab label="Sauvegarde" />
        </Tabs>

        {tabValue === 0 && (
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Nom de l'application"
                  value={settings.appName}
                  onChange={(e) => handleChange('appName', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Monnaie/Dévise"
                  value={settings.currency}
                  onChange={(e) => handleChange('currency', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Seuil d'alerte par défaut"
                  type="number"
                  value={settings.defaultAlertThreshold}
                  onChange={(e) => handleChange('defaultAlertThreshold', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="body2" gutterBottom>Logo de l'application</Typography>
                  <input
                    accept="image/*"
                    type="file"
                    onChange={handleLogoUpload}
                  />
                  {settings.logo && (
                    <Box sx={{ mt: 2 }}>
                      <img src={settings.logo} alt="Logo" style={{ maxWidth: '150px', maxHeight: '80px' }} />
                    </Box>
                  )}
                </Box>
              </Grid>
            </Grid>
            <Box sx={{ mt: 3 }}>
              <Button variant="contained" onClick={handleSave}>
                Sauvegarder
              </Button>
            </Box>
          </Box>
        )}

        {tabValue === 1 && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Utilisateurs</Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>
                Ajouter Utilisateur
              </Button>
            </Box>
            <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nom d'utilisateur</TableCell>
                    <TableCell>Rôle</TableCell>
                    <TableCell>Permissions</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.username}>
                      <TableCell sx={{ fontWeight: 500 }}>{user.username}</TableCell>
                      <TableCell>
                        <Chip 
                          label={user.role === 'admin' ? 'Administrateur' : 'Utilisateur'} 
                          color={user.role === 'admin' ? 'error' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {user.permissions?.length || 0} permission(s)
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleOpen(user)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteClick(user.username, 'utilisateur', handleDeleteUser)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {tabValue === 2 && (
          <Box sx={{ p: 3 }}>
            <Grid container spacing={4}>
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Unités de mesure</Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField size="small" label="Ajouter une unité" value={newUnite} onChange={(e) => setNewUnite(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addUnite()} sx={{ flex: 1, maxWidth: 300 }} />
                  <Button variant="contained" onClick={addUnite}>Ajouter</Button>
                </Box>
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Nom</TableCell>
                        <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {unites.map((unit) => (
                        <TableRow key={unit.id} hover>
                          <TableCell>{unit.id}</TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>{unit.nom}</TableCell>
                          <TableCell sx={{ textAlign: 'center' }}>
                            <IconButton color="error" size="small" onClick={() => deleteUnite(unit.id)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Types d'article</Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField size="small" label="Ajouter un type" value={newTypeArticle} onChange={(e) => setNewTypeArticle(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addTypeArticle()} sx={{ flex: 1, maxWidth: 300 }} />
                  <Button variant="contained" onClick={addTypeArticle}>Ajouter</Button>
                </Box>
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Nom</TableCell>
                        <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {typesArticle.map((type) => (
                        <TableRow key={type.id} hover>
                          <TableCell>{type.id}</TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>{type.nom}</TableCell>
                          <TableCell sx={{ textAlign: 'center' }}>
                            <IconButton color="error" size="small" onClick={() => deleteTypeArticle(type.id)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Modes de paiement</Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField size="small" label="Ajouter un mode" value={newModePaiement} onChange={(e) => setNewModePaiement(e.target.value)} sx={{ flex: 1 }} />
                  <Button variant="contained" onClick={() => addItem('modesPaiement', newModePaiement, setModesPaiement, loadModesPaiement, setNewModePaiement)}>Ajouter</Button>
                </Box>
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Mode de paiement</TableCell>
                        <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {modesPaiement.map((mode) => (
                        <TableRow key={mode} hover>
                          <TableCell sx={{ fontWeight: 500 }}>{mode}</TableCell>
                          <TableCell sx={{ textAlign: 'center' }}>
                            <IconButton color="error" size="small" onClick={() => deleteItem('modesPaiement', mode, setModesPaiement, loadModesPaiement)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Familles</Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField size="small" label="Ajouter une famille" value={newFamille} onChange={(e) => setNewFamille(e.target.value)} sx={{ flex: 1 }} />
                  <Button variant="contained" onClick={() => addItem('familles', newFamille, setFamilles, loadFamilles, setNewFamille)}>Ajouter</Button>
                </Box>
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Famille</TableCell>
                        <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {familles.map((fam) => (
                        <TableRow key={fam} hover>
                          <TableCell sx={{ fontWeight: 500 }}>{fam}</TableCell>
                          <TableCell sx={{ textAlign: 'center' }}>
                            <IconButton color="error" size="small" onClick={() => deleteItem('familles', fam, setFamilles, loadFamilles)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          </Box>
        )}

        {tabValue === 3 && (
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card sx={{ bgcolor: '#f0fdf4', border: '2px solid #86efac' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <DownloadIcon sx={{ color: '#16a34a', fontSize: 40 }} />
                      <Box>
                        <Typography variant="h6" sx={{ color: '#166534' }}>Export Valorisation Stock</Typography>
                        <Typography variant="body2" color="text.secondary">Exporter la valorisation du stock</Typography>
                      </Box>
                    </Box>
                    <Button variant="contained" color="success" startIcon={<DownloadIcon />} onClick={handleBackup}>
                      Télécharger
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Alert severity="info">Les données sont stockées dans MySQL. Faites régulièrement des sauvegardes de votre base de données.</Alert>
              </Grid>
            </Grid>
          </Box>
        )}
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingUser ? 'Modifier Utilisateur' : 'Ajouter Utilisateur'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Nom d'utilisateur"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              disabled={!!editingUser}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Mot de passe"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              helperText={editingUser ? 'Laissez vide pour conserver le mot de passe actuel' : ''}
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Rôle</InputLabel>
              <Select
                value={form.role}
                label="Rôle"
                onChange={(e) => setForm({ ...form, role: e.target.value, permissions: e.target.value === 'admin' ? PERMISSIONS_LIST.map(p => p.id) : [] })}
              >
                <MenuItem value="user">Utilisateur</MenuItem>
                <MenuItem value="admin">Administrateur</MenuItem>
              </Select>
            </FormControl>
            {form.role !== 'admin' && (
              <FormControl fullWidth>
                <InputLabel>Permissions</InputLabel>
                <Select
                  multiple
                  value={form.permissions}
                  label="Permissions"
                  onChange={(e) => setForm({ ...form, permissions: e.target.value })}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const perm = PERMISSIONS_LIST.find(p => p.id === value);
                        return perm ? <Chip key={value} label={perm.label} size="small" /> : null;
                      })}
                    </Box>
                  )}
                >
                  {PERMISSIONS_LIST.filter(p => p.id !== 'admin').map((perm) => (
                    <MenuItem key={perm.id} value={perm.id}>
                      <Checkbox checked={form.permissions.includes(perm.id)} />
                      <ListItemText primary={perm.label} secondary={perm.description} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            {userError && <Alert severity="error" sx={{ mt: 2 }}>{userError}</Alert>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Annuler</Button>
          <Button onClick={handleSaveUser} variant="contained">Sauvegarder</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmDelete.open} onClose={() => setConfirmDelete({ open: false, item: null, type: '', deleteFunc: null })}>
        <DialogTitle>Confirmation de suppression</DialogTitle>
        <DialogContent>
          <Typography>Êtes-vous sûr de vouloir supprimer ce {confirmDelete.type} : {confirmDelete.item} ?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete({ open: false, item: null, type: '', deleteFunc: null })}>
            Annuler
          </Button>
          <Button onClick={handleConfirmDelete} color="error">
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Config;
