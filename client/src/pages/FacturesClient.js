import React, { useState, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Typography, Box, Paper, Select, MenuItem, FormControl, InputLabel, Checkbox, FormControlLabel, Grid, Chip, Avatar,
} from '@mui/material';
import {
  Delete as DeleteIcon, Edit as EditIcon, Receipt as ReceiptIcon, Add as AddIcon,
} from '@mui/icons-material';
import ApiService from '../services/ApiService';
import { getCurrency } from '../utils/currency';

const FacturesClient = () => {
  const [factures, setFactures] = useState([]);
  const [livraisons, setLivraisons] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ livraisonId: '', montant: '', payee: false, dateEcheance: '', modePaiement: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [facturesData, livraisonsData, commandesData, clientsData] = await Promise.all([
        ApiService.get('/factures-client'),
        ApiService.get('/livraisons'),
        ApiService.get('/commandes-client'),
        ApiService.get('/clients'),
      ]);
      setFactures(facturesData);
      setLivraisons(livraisonsData);
      setCommandes(commandesData);
      setClients(clientsData);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleOpen = (f = null) => {
    if (f) {
      setEditing(f);
      setForm({ livraisonId: f.livraisonId || '', montant: f.montant || '', payee: f.payee || false, dateEcheance: f.dateEcheance || '', modePaiement: f.modePaiement || '' });
    } else {
      setEditing(null);
      setForm({ livraisonId: '', montant: '', payee: false, dateEcheance: '', modePaiement: '' });
    }
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setEditing(null); };

  const handleSave = async () => {
    try {
      const factureData = {
        livraisonId: parseInt(form.livraisonId),
        montant: parseFloat(form.montant),
        payee: form.payee,
        dateEcheance: form.dateEcheance,
        modePaiement: form.modePaiement,
        dateFacture: new Date().toISOString().split('T')[0],
      };

      if (editing) {
        await ApiService.put(`/factures-client/${editing.id}`, factureData);
      } else {
        await ApiService.post('/factures-client', factureData);
      }
      loadData();
      handleClose();
    } catch (err) {
      console.error('Error saving facture:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette facture ?')) {
      try {
        await ApiService.delete(`/factures-client/${id}`);
        loadData();
      } catch (err) {
        console.error('Error deleting facture:', err);
      }
    }
  };

  const getLivraisonInfo = (livraisonId) => {
    const livraison = livraisons.find(l => l.id === livraisonId);
    if (!livraison) return 'Inconnue';
    const commande = commandes.find(c => c.id === livraison.commandeClientId);
    if (!commande) return 'Commande inconnue';
    const client = clients.find(c => c.id === commande.clientId);
    return `${client ? client.nom : 'Inconnu'}`;
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 48, height: 48, bgcolor: '#ec4899' }}><ReceiptIcon /></Avatar>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Factures Client</Typography>
            <Typography variant="body2" color="text.secondary">{factures.length} facture(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()} sx={{ borderRadius: 2 }}>Nouvelle Facture</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Montant</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Echeance</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {factures.map((f) => (
              <TableRow key={f.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{getLivraisonInfo(f.livraisonId)}</TableCell>
                <TableCell sx={{ color: '#10b981', fontWeight: 600 }}>{parseFloat(f.montant || 0).toLocaleString('fr-FR')} {getCurrency()}</TableCell>
                <TableCell><Chip label={f.payee ? 'Payee' : 'Impayee'} color={f.payee ? 'success' : 'error'} size="small" /></TableCell>
                <TableCell>{f.dateEcheance ? new Date(f.dateEcheance).toLocaleDateString() : '-'}</TableCell>
                <TableCell>{new Date(f.dateFacture).toLocaleDateString()}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <IconButton size="small" onClick={() => handleOpen(f)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(f.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#ec4899', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>
          {editing ? 'Modifier Facture' : 'Nouvelle Facture'}
        </DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Livraison associée</InputLabel>
              <Select value={form.livraisonId} label="Livraison associée" onChange={(e) => setForm({...form, livraisonId: e.target.value})}>
                {livraisons.map(l => <MenuItem key={l.id} value={l.id}>{getLivraisonInfo(l.id)}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField fullWidth label={`Montant (${getCurrency()})`} type="number" value={form.montant} onChange={(e) => setForm({...form, montant: e.target.value})} />
            <TextField fullWidth label="Mode de paiement" value={form.modePaiement} onChange={(e) => setForm({...form, modePaiement: e.target.value})} placeholder="Espèces, Carte, Virement" />
            <TextField fullWidth label="Date d'échéance" type="date" value={form.dateEcheance} onChange={(e) => setForm({...form, dateEcheance: e.target.value})} InputLabelProps={{ shrink: true }} />
            <FormControlLabel control={<Checkbox checked={form.payee} onChange={(e) => setForm({...form, payee: e.target.checked})} />} label="Facture payée" />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSave} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#ec4899' }}>{editing ? 'Modifier' : 'Creer'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
export default FacturesClient;