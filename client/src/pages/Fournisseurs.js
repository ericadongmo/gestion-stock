import React, { useState, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Typography, Box, Paper, Avatar
} from '@mui/material';
import {
  Delete as DeleteIcon, Edit as EditIcon, Business as BusinessIcon, Add as AddIcon
} from '@mui/icons-material';
import { fournisseurApi } from '../services/ApiService';

const Fournisseurs = () => {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: '', email: '', telephone: '', adresse: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const data = await fournisseurApi.getAll();
      setFournisseurs(data);
    } catch (err) {
      console.error('Erreur chargement fournisseurs:', err);
    }
  };

  const handleOpen = (f = null) => {
    if (f) {
      setEditing(f);
      setForm({ nom: f.nom || '', email: f.email || '', telephone: f.telephone || '', adresse: f.adresse || '' });
    } else {
      setEditing(null);
      setForm({ nom: '', email: '', telephone: '', adresse: '' });
    }
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setEditing(null); };

  const handleSave = async () => {
    if (!form.nom) return;
    try {
      if (editing) await fournisseurApi.update(editing.id, form);
      else await fournisseurApi.create(form);
      await loadData();
      handleClose();
    } catch (err) {
      console.error('Erreur sauvegarde fournisseur:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer ce fournisseur ?')) {
      try {
        await fournisseurApi.delete(id);
        await loadData();
      } catch (err) {
        console.error('Erreur suppression fournisseur:', err);
      }
    }
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 48, height: 48, bgcolor: '#10b981' }}><BusinessIcon /></Avatar>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Fournisseurs</Typography>
            <Typography variant="body2" color="text.secondary">{fournisseurs.length} fournisseur(s)</Typography>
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
            {fournisseurs.map((f) => (
              <TableRow key={f.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{f.nom}</TableCell>
                <TableCell>{f.email || '-'}</TableCell>
                <TableCell>{f.telephone || '-'}</TableCell>
                <TableCell>{f.adresse || '-'}</TableCell>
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
        <DialogTitle sx={{ bgcolor: '#10b981', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <BusinessIcon /> {editing ? 'Modifier Fournisseur' : 'Nouveau Fournisseur'}
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField fullWidth label="Nom de l'entreprise *" value={form.nom} onChange={(e) => setForm({...form, nom: e.target.value})} placeholder="Nom du fournisseur" />
            <TextField fullWidth label="Adresse email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="contact@fournisseur.com" />
            <TextField fullWidth label="Numéro de téléphone" value={form.telephone} onChange={(e) => setForm({...form, telephone: e.target.value})} placeholder="+225 XX XX XX XX XX" />
            <TextField fullWidth label="Adresse postale" value={form.adresse} onChange={(e) => setForm({...form, adresse: e.target.value})} placeholder="Rue, quartier, ville" />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSave} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#10b981' }}>{editing ? 'Modifier' : 'Creer'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Fournisseurs;
