import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow,
  IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Grid, Alert, FormControl, InputLabel, Select,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import ApiService from '../services/ApiService';
import { getCurrency, formatCurrency } from '../utils/currency';

const Receptions = () => {
  const [receptions, setReceptions] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [articles, setArticles] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedCommande, setSelectedCommande] = useState(null);
  const [form, setForm] = useState({
    commandeId: '',
    lignes: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [receptionsData, commandesData, fournisseursData, articlesData] = await Promise.all([
        ApiService.get('/receptions'),
        ApiService.get('/commandes-fournisseur'),
        ApiService.get('/fournisseurs'),
        ApiService.get('/articles'),
      ]);
      setReceptions(receptionsData);
      const nonReceptionnees = commandesData.filter(c => c.statut !== 'RECEPTIONNEE');
      setCommandes(nonReceptionnees);
      setFournisseurs(fournisseursData);
      setArticles(articlesData);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleCommandeChange = async (commandeId) => {
    try {
      const commande = await ApiService.get(`/commandes-fournisseur/${commandeId}`);
      if (commande) {
        const lignesReception = commande.lignes ? commande.lignes.map(ligne => ({
          articleId: ligne.articleId,
          quantiteCommandee: ligne.quantite,
          quantiteRecue: ligne.quantite,
          prixUnitaireHT: ligne.prixUnitaireHT,
        })) : [];

        setForm({
          commandeId,
          lignes: lignesReception,
        });
        setSelectedCommande(commande);
      }
    } catch (err) {
      console.error('Error loading commande:', err);
    }
  };

  const handleSubmit = async () => {
    try {
      const receptionData = {
        commandeId: form.commandeId,
        lignes: form.lignes,
        fournisseurId: selectedCommande.fournisseurId,
        dateReception: new Date().toISOString().split('T')[0],
      };

      await ApiService.post('/receptions', receptionData);

      await ApiService.put(`/commandes-fournisseur/${selectedCommande.id}`, {
        statut: 'RECEPTIONNEE'
      });

      loadData();
      setForm({ commandeId: '', lignes: [] });
      setSelectedCommande(null);
      setOpen(false);
    } catch (err) {
      console.error('Error creating reception:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette réception ?')) {
      try {
        await ApiService.delete(`/receptions/${id}`);
        loadData();
      } catch (err) {
        console.error('Error deleting reception:', err);
      }
    }
  };

  const modifierLigne = (index, field, value) => {
    const nouvellesLignes = [...form.lignes];
    nouvellesLignes[index][field] = value;
    setForm({ ...form, lignes: nouvellesLignes });
  };

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'RECEPTIONNEE': return 'success';
      case 'FACTUREE': return 'info';
      default: return 'default';
    }
  };

  const getStatutLabel = (statut) => {
    switch (statut) {
      case 'RECEPTIONNEE': return 'Réceptionnée';
      case 'FACTUREE': return 'Facturée';
      default: return statut;
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2">
          Réceptions
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Nouvelle Réception
        </Button>
      </Box>

      {commandes.length === 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Aucune commande fournisseur en attente de réception.
        </Alert>
      )}

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>N° Réception</TableCell>
              <TableCell>Fournisseur</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Total HT</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {receptions.map((reception) => {
              const fournisseur = fournisseurs.find(f => f.id === reception.fournisseurId);
              return (
                <TableRow key={reception.id}>
                  <TableCell>{reception.numero}</TableCell>
                  <TableCell>{fournisseur ? fournisseur.nom : 'N/A'}</TableCell>
                  <TableCell>{new Date(reception.dateReception).toLocaleDateString()}</TableCell>
                  <TableCell>{formatCurrency(reception.totalHT)} {getCurrency()}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatutLabel(reception.statut)}
                      color={getStatutColor(reception.statut)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" color="primary">
                      <ReceiptIcon />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(reception.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>

      {/* Dialog pour nouvelle reception */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xl" fullWidth>
        <DialogTitle sx={{ bgcolor: '#10b981', color: 'white', py: 2, fontSize: '1.25rem' }}>
          Nouvelle Reception
        </DialogTitle>
        <DialogContent sx={{ mt: 2, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Commande Fournisseur</InputLabel>
              <Select value={form.commandeId} label="Commande Fournisseur" onChange={(e) => handleCommandeChange(e.target.value)}>
                {commandes.map((commande) => {
                  const fournisseur = fournisseurs.find(f => f.id === commande.fournisseurId);
                  return (
                    <MenuItem key={commande.id} value={commande.id}>
                      {commande.numero} - {fournisseur?.nom || 'N/A'}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>

            {selectedCommande && (
              <>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Articles a receptionner
                </Typography>
                {form.lignes.map((ligne, index) => {
                  const article = articles.find(a => a.id === ligne.articleId);
                  return (
                    <Paper key={index} sx={{ p: 2, bgcolor: '#f8fafc' }}>
                      <TextField
                        fullWidth
                        label="Article"
                        value={article ? `${article.nom} (${article.reference})` : ''}
                        InputProps={{ readOnly: true }}
                        sx={{ mb: 2 }}
                      />
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                          type="number"
                          label="Commande"
                          value={ligne.quantiteCommandee}
                          InputProps={{ readOnly: true }}
                          fullWidth
                        />
                        <TextField
                          type="number"
                          label="Recu"
                          value={ligne.quantiteRecue}
                          onChange={(e) => modifierLigne(index, 'quantiteRecue', parseInt(e.target.value) || 0)}
                          fullWidth
                        />
                        <TextField
                          type="number"
                          label="Prix HT"
                          value={ligne.prixUnitaireHT}
                          onChange={(e) => modifierLigne(index, 'prixUnitaireHT', parseFloat(e.target.value) || 0)}
                          fullWidth
                        />
                      </Box>
                    </Paper>
                  );
                })}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpen(false)} sx={{ fontSize: '1rem', py: 1 }}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!selectedCommande} sx={{ fontSize: '1rem', py: 1, px: 4, bgcolor: '#10b981' }}>
            Enregistrer Reception
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Receptions;