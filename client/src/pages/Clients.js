import React, { useState, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Typography, Box, Paper, Avatar
} from '@mui/material';
import {
  Delete as DeleteIcon, Edit as EditIcon, Person as PersonIcon, Add as AddIcon
} from '@mui/icons-material';
import { clientApi } from '../services/ApiService';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [form, setForm] = useState({ nom: '', email: '', telephone: '', adresse: '' });

  useEffect(() => { loadClients(); }, []);

  const loadClients = async () => {
    try {
      const data = await clientApi.getAll();
      setClients(data);
    } catch (err) {
      console.error('Erreur chargement clients:', err);
    }
  };

  const handleOpen = (client = null) => {
    if (client) {
      setEditingClient(client);
      setForm({ nom: client.nom || '', email: client.email || '', telephone: client.telephone || '', adresse: client.adresse || '' });
    } else {
      setEditingClient(null);
      setForm({ nom: '', email: '', telephone: '', adresse: '' });
    }
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setEditingClient(null); };

  const handleSave = async () => {
    if (!form.nom) return;
    try {
      if (editingClient) await clientApi.update(editingClient.id, form);
      else await clientApi.create(form);
      await loadClients();
      handleClose();
    } catch (err) {
      console.error('Erreur sauvegarde client:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer ce client ?')) {
      try {
        await clientApi.delete(id);
        await loadClients();
      } catch (err) {
        console.error('Erreur suppression client:', err);
      }
    }
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 48, height: 48, bgcolor: '#4f46e5' }}><PersonIcon /></Avatar>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Clients</Typography>
            <Typography variant="body2" color="text.secondary">{clients.length} client(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()} sx={{ borderRadius: 2 }}>Ajouter</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Nom</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Telephone</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Adresse</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{client.nom}</TableCell>
                <TableCell>{client.email || '-'}</TableCell>
                <TableCell>{client.telephone || '-'}</TableCell>
                <TableCell>{client.adresse || '-'}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <IconButton size="small" onClick={() => handleOpen(client)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(client.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#4f46e5', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <PersonIcon /> {editingClient ? 'Modifier Client' : 'Nouveau Client'}
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField fullWidth label="Nom complet *" value={form.nom} onChange={(e) => setForm({...form, nom: e.target.value})} placeholder="Entrez le nom du client" />
            <TextField fullWidth label="Adresse email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="email@exemple.com" />
            <TextField fullWidth label="Numéro de téléphone" value={form.telephone} onChange={(e) => setForm({...form, telephone: e.target.value})} placeholder="+225 XX XX XX XX XX" />
            <TextField fullWidth label="Adresse postale" value={form.adresse} onChange={(e) => setForm({...form, adresse: e.target.value})} placeholder="Rue, quartier, ville" />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSave} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#4f46e5' }}>{editingClient ? 'Modifier' : 'Creer'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Clients;
