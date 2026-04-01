import React, { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography, Box, Paper, Select, MenuItem, FormControl, InputLabel, Chip, Avatar } from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon, Assignment as AssignmentIcon, Add as AddIcon } from '@mui/icons-material';
import { devisApi, clientApi } from '../services/ApiService';
import { getCurrency } from '../utils/currency';

const Devis = () => {
  const [devis, setDevis] = useState([]);
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ client_id: '', montant: '', statut: 'EN_ATTENTE' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [devisData, clientsData] = await Promise.all([devisApi.getAll(), clientApi.getAll()]);
      setDevis(devisData);
      setClients(clientsData);
    } catch (err) {
      console.error('Erreur chargement devis:', err);
    }
  };

  const handleOpen = (d = null) => {
    if (d) {
      setEditing(d);
      setForm({ client_id: d.client_id || '', montant: d.montant || '', statut: d.statut || 'EN_ATTENTE' });
    } else {
      setEditing(null);
      setForm({ client_id: '', montant: '', statut: 'EN_ATTENTE' });
    }
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setEditing(null); };

  const handleSave = async () => {
    try {
      if (editing) await devisApi.updateStatut(editing.id, { statut: form.statut });
      await loadData();
      handleClose();
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer ce devis ?')) {
      try {
        await devisApi.delete(id);
        await loadData();
      } catch (err) {
        console.error('Erreur suppression:', err);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACCEPTE': return 'success';
      case 'REFUSE': return 'error';
      default: return 'warning';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'ACCEPTE': return 'Accepté';
      case 'REFUSE': return 'Refusé';
      case 'EN_ATTENTE': return 'En cours';
      default: return status;
    }
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.nom : 'N/A';
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 48, height: 48, bgcolor: '#4f46e5' }}><AssignmentIcon /></Avatar>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Devis</Typography>
            <Typography variant="body2" color="text.secondary">{devis.length} devis</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()} sx={{ borderRadius: 2 }}>Nouveau Devis</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Montant</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {devis.map((d) => (
              <TableRow key={d.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{getClientName(d.client_id)}</TableCell>
                <TableCell sx={{ color: '#10b981', fontWeight: 600 }}>{parseFloat(d.montant || 0).toLocaleString('fr-FR')} {getCurrency()}</TableCell>
                <TableCell><Chip label={getStatusLabel(d.statut)} color={getStatusColor(d.statut)} size="small" /></TableCell>
                <TableCell>{d.date_devis ? new Date(d.date_devis).toLocaleDateString() : '-'}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <IconButton size="small" onClick={() => handleOpen(d)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(d.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#4f46e5', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>
          Modifier Devis
        </DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Client</InputLabel>
              <Select value={form.client_id} label="Client" onChange={(e) => setForm({...form, client_id: e.target.value})}>
                {clients.map(c => <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField fullWidth label={`Montant (${getCurrency()})`} type="number" value={form.montant} onChange={(e) => setForm({...form, montant: e.target.value})} />
            <FormControl fullWidth>
              <InputLabel>Statut du devis</InputLabel>
              <Select value={form.statut} label="Statut du devis" onChange={(e) => setForm({...form, statut: e.target.value})}>
                <MenuItem value="EN_ATTENTE">En cours</MenuItem>
                <MenuItem value="ACCEPTE">Accepté</MenuItem>
                <MenuItem value="REFUSE">Refusé</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSave} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#4f46e5' }}>Enregistrer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Devis;
