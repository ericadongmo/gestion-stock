import React, { useState, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography, Box, Paper, Select, MenuItem, FormControl, InputLabel, Checkbox, FormControlLabel,
} from '@mui/material';
import {
  ShoppingCart as CartIcon, Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon,
} from '@mui/icons-material';
import ApiService from '../services/ApiService';
import { getCurrency } from '../utils/currency';

const CommandesClient = () => {
  const [commandes, setCommandes] = useState([]);
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingCommande, setEditingCommande] = useState(null);
  const [form, setForm] = useState({ clientId: '', montant: '', livree: false });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [commandesData, clientsData] = await Promise.all([
        ApiService.get('/commandes-client'),
        ApiService.get('/clients'),
      ]);
      setCommandes(commandesData);
      setClients(clientsData);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleOpen = (commande = null) => {
    if (commande) {
      setEditingCommande(commande);
      setForm({ clientId: commande.clientId, montant: commande.montant, livree: commande.livree });
    } else {
      setEditingCommande(null);
      setForm({ clientId: '', montant: '', livree: false });
    }
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setEditingCommande(null); };

  const handleSubmit = async () => {
    try {
      const commandeData = {
        clientId: parseInt(form.clientId),
        montant: parseFloat(form.montant),
        livree: form.livree,
        dateCommande: new Date().toISOString().split('T')[0],
      };

      if (editingCommande) {
        const updatedCommande = await ApiService.put(`/commandes-client/${editingCommande.id}`, commandeData);
        setCommandes(commandes.map(c => c.id === editingCommande.id ? updatedCommande : c));
      } else {
        const newCommande = await ApiService.post('/commandes-client', commandeData);
        setCommandes([...commandes, newCommande]);
      }
      loadData();
      handleClose();
    } catch (error) {
      console.error('Error saving commande:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) {
      try {
        await ApiService.delete(`/commandes-client/${id}`);
        loadData();
      } catch (error) {
        console.error('Error deleting commande:', error);
      }
    }
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.nom : 'Inconnu';
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CartIcon sx={{ color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Commandes Client</Typography>
            <Typography variant="body2" color="text.secondary">{commandes.length} commande(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>Nouvelle Commande</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Montant</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Livrée</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {commandes.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{getClientName(c.clientId)}</TableCell>
                <TableCell sx={{ color: '#8b5cf6', fontWeight: 600 }}>{c.montant?.toLocaleString('fr-FR')} {getCurrency()}</TableCell>
                <TableCell>
                  <Typography sx={{ color: c.livree ? '#10b981' : '#f59e0b', fontWeight: 600 }}>{c.livree ? 'Oui' : 'Non'}</Typography>
                </TableCell>
                <TableCell>{new Date(c.dateCommande).toLocaleDateString()}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <IconButton size="small" onClick={() => handleOpen(c)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(c.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#8b5cf6', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>
          {editingCommande ? 'Modifier Commande' : 'Nouvelle Commande'}
        </DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Client</InputLabel>
              <Select value={form.clientId} label="Client" onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                {clients.map((client) => (<MenuItem key={client.id} value={client.id}>{client.nom}</MenuItem>))}
              </Select>
            </FormControl>
            <TextField fullWidth label="Montant" type="number" value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} />
            <FormControlLabel control={<Checkbox checked={form.livree} onChange={(e) => setForm({ ...form, livree: e.target.checked })} />} label="Livrée" />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#8b5cf6' }}>{editingCommande ? 'Modifier' : 'Créer'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommandesClient;