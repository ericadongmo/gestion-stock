import React, { useState, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography, Box, Paper, Select, MenuItem, FormControl, InputLabel, Checkbox, FormControlLabel,
} from '@mui/material';
import {
  LocalShipping as ShippingIcon, Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon,
} from '@mui/icons-material';
import ApiService from '../services/ApiService';
import { getCurrency } from '../utils/currency';

const Livraisons = () => {
  const [livraisons, setLivraisons] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingLivraison, setEditingLivraison] = useState(null);
  const [form, setForm] = useState({ commandeClientId: '', montant: '', facturee: false });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [livraisonsData, commandesData, clientsData] = await Promise.all([
        ApiService.get('/livraisons'),
        ApiService.get('/commandes-client'),
        ApiService.get('/clients'),
      ]);
      setLivraisons(livraisonsData);
      setCommandes(commandesData);
      setClients(clientsData);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleOpen = (livraison = null) => {
    if (livraison) {
      setEditingLivraison(livraison);
      setForm({ commandeClientId: livraison.commandeClientId, montant: livraison.montant, facturee: livraison.facturee });
    } else {
      setEditingLivraison(null);
      setForm({ commandeClientId: '', montant: '', facturee: false });
    }
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setEditingLivraison(null); };

  const handleSubmit = async () => {
    try {
      const livraisonData = {
        commandeClientId: parseInt(form.commandeClientId),
        montant: parseFloat(form.montant),
        facturee: form.facturee,
        dateLivraison: new Date().toISOString().split('T')[0],
      };

      if (editingLivraison) {
        const updatedLivraison = await ApiService.put(`/livraisons/${editingLivraison.id}`, livraisonData);
        setLivraisons(livraisons.map(l => l.id === editingLivraison.id ? updatedLivraison : l));
      } else {
        const newLivraison = await ApiService.post('/livraisons', livraisonData);
        setLivraisons([...livraisons, newLivraison]);
      }
      loadData();
      handleClose();
    } catch (error) {
      console.error('Error saving livraison:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette livraison ?')) {
      try {
        await ApiService.delete(`/livraisons/${id}`);
        loadData();
      } catch (error) {
        console.error('Error deleting livraison:', error);
      }
    }
  };

  const getCommandeInfo = (commandeId) => {
    const commande = commandes.find(c => c.id === commandeId);
    if (!commande) return 'Inconnue';
    const client = clients.find(c => c.id === commande.clientId);
    return `${client ? client.nom : 'Inconnu'} - ${commande.montant} ${getCurrency()}`;
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShippingIcon sx={{ color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Livraisons</Typography>
            <Typography variant="body2" color="text.secondary">{livraisons.length} livraison(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>Nouvelle Livraison</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Commande Client</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Montant</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Facturée</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {livraisons.map((l) => (
              <TableRow key={l.id} hover>
                <TableCell>{getCommandeInfo(l.commandeClientId)}</TableCell>
                <TableCell sx={{ color: '#10b981', fontWeight: 600 }}>{l.montant?.toLocaleString('fr-FR')} {getCurrency()}</TableCell>
                <TableCell>
                  <Typography sx={{ color: l.facturee ? '#10b981' : '#f59e0b', fontWeight: 600 }}>
                    {l.facturee ? 'Oui' : 'Non'}
                  </Typography>
                </TableCell>
                <TableCell>{new Date(l.dateLivraison).toLocaleDateString()}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <IconButton size="small" onClick={() => handleOpen(l)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(l.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#f59e0b', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>
          {editingLivraison ? 'Modifier Livraison' : 'Nouvelle Livraison'}
        </DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Commande Client</InputLabel>
              <Select value={form.commandeClientId} label="Commande Client" onChange={(e) => setForm({ ...form, commandeClientId: e.target.value })}>
                {commandes.map((commande) => (
                  <MenuItem key={commande.id} value={commande.id}>{getCommandeInfo(commande.id)}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField fullWidth label="Montant" type="number" value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} />
            <FormControlLabel control={<Checkbox checked={form.facturee} onChange={(e) => setForm({ ...form, facturee: e.target.checked })} />} label="Facturée" />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#f59e0b' }}>{editingLivraison ? 'Modifier' : 'Créer'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Livraisons;