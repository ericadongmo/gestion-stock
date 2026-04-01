import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Grid, FormControl, InputLabel, Select } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Visibility as ViewIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { commandeFournisseurApi, fournisseurApi, articleApi } from '../services/ApiService';
import { getCurrency, formatCurrency } from '../utils/currency';

const CommandesFournisseur = () => {
  const [commandes, setCommandes] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [articles, setArticles] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fournisseur_id: '', lignes: [{ article_id: '', quantite: 1, prix_unitaire_ht: 0 }] });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [commandesData, fournisseursData, articlesData] = await Promise.all([
        commandeFournisseurApi.getAll(),
        fournisseurApi.getAll(),
        articleApi.getAll()
      ]);
      setCommandes(commandesData);
      setFournisseurs(fournisseursData);
      setArticles(articlesData);
    } catch (err) {
      console.error('Erreur chargement données:', err);
    }
  };

  const handleSubmit = async () => {
    try {
      await commandeFournisseurApi.create(form);
      await loadData();
      setForm({ fournisseur_id: '', lignes: [{ article_id: '', quantite: 1, prix_unitaire_ht: 0 }] });
      setOpen(false);
    } catch (err) {
      console.error('Erreur création commande:', err);
    }
  };

  const handleConfirm = async (id) => {
    try {
      await commandeFournisseurApi.update(id, { statut: 'CONFIRMEE' });
      await loadData();
    } catch (err) {
      console.error('Erreur confirmation:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) {
      try {
        await commandeFournisseurApi.delete(id);
        await loadData();
      } catch (err) {
        console.error('Erreur suppression:', err);
      }
    }
  };

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'EN_ATTENTE': return 'warning';
      case 'CONFIRMEE': return 'info';
      case 'RECEPTIONNEE': return 'success';
      case 'ANNULEE': return 'error';
      default: return 'default';
    }
  };

  const getStatutLabel = (statut) => {
    switch (statut) {
      case 'EN_ATTENTE': return 'En attente';
      case 'CONFIRMEE': return 'Confirmée';
      case 'RECEPTIONNEE': return 'Réceptionnée';
      case 'ANNULEE': return 'Annulée';
      default: return statut;
    }
  };

  const ajouterLigne = () => {
    setForm({ ...form, lignes: [...form.lignes, { article_id: '', quantite: 1, prix_unitaire_ht: 0 }] });
  };

  const modifierLigne = (index, field, value) => {
    const nouvellesLignes = [...form.lignes];
    nouvellesLignes[index][field] = value;
    setForm({ ...form, lignes: nouvellesLignes });
  };

  const supprimerLigne = (index) => {
    if (form.lignes.length > 1) {
      const nouvellesLignes = form.lignes.filter((_, i) => i !== index);
      setForm({ ...form, lignes: nouvellesLignes });
    }
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography sx={{ color: 'white', fontWeight: 700 }}>CMD</Typography>
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Commandes Fournisseurs</Typography>
            <Typography variant="body2" color="text.secondary">{commandes.length} commande(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ borderRadius: 2, bgcolor: '#8b5cf6' }}>Nouvelle Commande</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>N° Commande</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Fournisseur</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Total HT</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {commandes.map((commande) => (
              <TableRow key={commande.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{commande.numero}</TableCell>
                <TableCell>{commande.fournisseur_nom || 'N/A'}</TableCell>
                <TableCell>{commande.date_commande ? new Date(commande.date_commande).toLocaleDateString() : '-'}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{formatCurrency(commande.total_ht)} {getCurrency()}</TableCell>
                <TableCell><Chip label={getStatutLabel(commande.statut)} color={getStatutColor(commande.statut)} size="small" /></TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  {commande.statut === 'EN_ATTENTE' && (
                    <IconButton size="small" color="success" onClick={() => handleConfirm(commande.id)}><CheckCircleIcon fontSize="small" /></IconButton>
                  )}
                  <IconButton size="small" color="error" onClick={() => handleDelete(commande.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#8b5cf6', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>Nouvelle Commande Fournisseur</DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Fournisseur</InputLabel>
              <Select value={form.fournisseur_id} label="Fournisseur" onChange={(e) => setForm({ ...form, fournisseur_id: e.target.value })}>
                {fournisseurs.map((f) => <MenuItem key={f.id} value={f.id}>{f.nom}</MenuItem>)}
              </Select>
            </FormControl>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Lignes de commande</Typography>
            {form.lignes.map((ligne, index) => (
              <Box key={index} sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Article</InputLabel>
                  <Select value={ligne.article_id} label="Article" onChange={(e) => modifierLigne(index, 'article_id', e.target.value)}>
                    {articles.map((a) => <MenuItem key={a.id} value={a.id}>{a.nom} ({a.reference})</MenuItem>)}
                  </Select>
                </FormControl>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField fullWidth label="Quantité" type="number" value={ligne.quantite} onChange={(e) => modifierLigne(index, 'quantite', parseInt(e.target.value) || 1)} />
                  <TextField fullWidth label={`Prix unitaire HT (${getCurrency()})`} type="number" value={ligne.prix_unitaire_ht} onChange={(e) => modifierLigne(index, 'prix_unitaire_ht', parseFloat(e.target.value) || 0)} />
                </Box>
                {form.lignes.length > 1 && (
                  <Button fullWidth variant="outlined" color="error" onClick={() => supprimerLigne(index)} sx={{ mt: 2 }}>Supprimer</Button>
                )}
              </Box>
            ))}
            <Button variant="outlined" onClick={ajouterLigne}>+ Ajouter une ligne</Button>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={() => setOpen(false)} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!form.fournisseur_id} sx={{ px: 4, py: 1.5, bgcolor: '#8b5cf6' }}>Creer la commande</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommandesFournisseur;
