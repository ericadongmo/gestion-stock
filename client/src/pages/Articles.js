import React, { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, TextField, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography, Box, Paper, Grid, Select, MenuItem, FormControl, InputLabel, Chip, Alert } from '@mui/material';
import { Inventory as InventoryIcon, Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Warning as WarningIcon } from '@mui/icons-material';
import { articleApi, fournisseurApi, typeArticleApi, uniteMesureApi } from '../services/ApiService';
import { getCurrency } from '../utils/currency';

const Articles = () => {
  const [articles, setArticles] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [form, setForm] = useState({ typeArticle: '', reference: '', nom: '', prixAchat: '', prixVente: '', uniteMesure: '', stock: '', seuilAlerte: '', fournisseurId: '' });
  const [fournisseurs, setFournisseurs] = useState([]);
  const [typesArticle, setTypesArticle] = useState([]);
  const [unites, setUnites] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [articlesData, fournisseursData, typesData, unitesData] = await Promise.all([
        articleApi.getAll(),
        fournisseurApi.getAll(),
        typeArticleApi.getAll(),
        uniteMesureApi.getAll()
      ]);
      setArticles(articlesData);
      setFournisseurs(fournisseursData);
      setTypesArticle(typesData.map(t => ({ id: t.id, nom: t.nom })));
      setUnites(unitesData.map(u => ({ id: u.id, nom: u.nom })));
    } catch (err) {
      console.error('Erreur chargement données:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (article = null) => {
    if (article) {
      setEditingArticle(article);
      setForm({
        typeArticle: article.type_article || '',
        reference: article.reference,
        nom: article.nom,
        prixAchat: article.prix_achat || '',
        prixVente: article.prix_vente || '',
        uniteMesure: article.unite_mesure || '',
        stock: article.stock || '',
        seuilAlerte: article.seuil_alerte || '',
        fournisseurId: article.fournisseur_id || ''
      });
    } else {
      setEditingArticle(null);
      setForm({ typeArticle: '', reference: '', nom: '', prixAchat: '', prixVente: '', uniteMesure: '', stock: '', seuilAlerte: '', fournisseurId: '' });
    }
    setError('');
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setEditingArticle(null); };

  const handleSave = async () => {
    if (!form.reference || !form.nom) { setError('Reference et Nom sont obligatoires'); return; }
    try {
      const articleData = {
        type_article: form.typeArticle,
        reference: form.reference,
        nom: form.nom,
        prix_achat: parseFloat(form.prixAchat) || 0,
        prix_vente: parseFloat(form.prixVente) || 0,
        unite_mesure: form.uniteMesure,
        stock: parseFloat(form.stock) || 0,
        seuil_alerte: parseFloat(form.seuilAlerte) || 0,
        fournisseur_id: form.fournisseurId
      };
      if (editingArticle) await articleApi.update(editingArticle.id, articleData);
      else await articleApi.create(articleData);
      await loadData();
      handleClose();
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
      setError('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cet article ?')) {
      try {
        await articleApi.delete(id);
        await loadData();
      } catch (err) {
        console.error('Erreur suppression:', err);
      }
    }
  };

  const getStockColor = (stock, seuil) => { if (stock === 0) return '#ef4444'; if (stock <= seuil) return '#f59e0b'; return '#10b981'; };
  const valeurTotale = articles.reduce((sum, a) => sum + (parseFloat(a.stock || 0) * parseFloat(a.prix_achat || 0)), 0);

  const getTypeName = (typeId) => {
    const type = typesArticle.find(t => t.id === typeId);
    return type ? type.nom : '-';
  };

  const getUniteName = (uniteId) => {
    const unite = unites.find(u => u.id === uniteId);
    return unite ? unite.nom : '-';
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <InventoryIcon sx={{ color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Stock des Articles</Typography>
            <Typography variant="body2" color="text.secondary">{articles.length} article(s) - Valeur: {valeurTotale.toLocaleString('fr-FR')} {getCurrency()}</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>Ajouter</Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Ref</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Nom</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Prix Achat</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Prix Vente</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Stock</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Valeur</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {articles.map((article) => (
              <TableRow key={article.id} hover>
                <TableCell>{getTypeName(article.type_article)}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{article.reference}</TableCell>
                <TableCell>{article.nom}</TableCell>
                <TableCell sx={{ color: '#10b981', fontWeight: 600 }}>{parseFloat(article.prix_achat || 0).toLocaleString('fr-FR')} {getCurrency()}</TableCell>
                <TableCell sx={{ color: '#4f46e5', fontWeight: 600 }}>{parseFloat(article.prix_vente || 0).toLocaleString('fr-FR')} {getCurrency()}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: getStockColor(article.stock, article.seuil_alerte) }} />
                    <Typography sx={{ fontWeight: 600, color: getStockColor(article.stock, article.seuil_alerte) }}>{article.stock}</Typography>
                    {parseFloat(article.stock || 0) <= parseFloat(article.seuil_alerte || 0) && <WarningIcon sx={{ fontSize: 16, color: '#f59e0b' }} />}
                  </Box>
                </TableCell>
                <TableCell sx={{ color: '#ec4899', fontWeight: 600 }}>{(parseFloat(article.stock || 0) * parseFloat(article.prix_achat || 0)).toLocaleString('fr-FR')} {getCurrency()}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <IconButton size="small" onClick={() => handleOpen(article)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(article.id)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#4f46e5', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>
          {editingArticle ? 'Modifier Article' : 'Nouvel Article'}
        </DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField fullWidth label="Référence *" value={form.reference} onChange={(e) => setForm({...form, reference: e.target.value})} placeholder="Code article" />
            <TextField fullWidth label="Nom de l'article *" value={form.nom} onChange={(e) => setForm({...form, nom: e.target.value})} placeholder="Désignation de l'article" />
            <FormControl fullWidth>
              <InputLabel>Type d'article</InputLabel>
              <Select value={form.typeArticle} label="Type d'article" onChange={(e) => setForm({...form, typeArticle: e.target.value})}>
                {typesArticle.map(t => <MenuItem key={t.id} value={t.id}>{t.nom}</MenuItem>)}
              </Select>
            </FormControl>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField fullWidth label={`Prix d'achat (${getCurrency()})`} type="number" value={form.prixAchat} onChange={(e) => setForm({...form, prixAchat: e.target.value})} />
              <TextField fullWidth label={`Prix de vente (${getCurrency()})`} type="number" value={form.prixVente} onChange={(e) => setForm({...form, prixVente: e.target.value})} />
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField fullWidth label="Stock initial" type="number" value={form.stock} onChange={(e) => setForm({...form, stock: e.target.value})} />
              <TextField fullWidth label="Seuil d'alerte" type="number" value={form.seuilAlerte} onChange={(e) => setForm({...form, seuilAlerte: e.target.value})} />
            </Box>
            <FormControl fullWidth>
              <InputLabel>Unité de mesure</InputLabel>
              <Select value={form.uniteMesure} label="Unité de mesure" onChange={(e) => setForm({...form, uniteMesure: e.target.value})}>
                {unites.map(u => <MenuItem key={u.id} value={u.id}>{u.nom}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Fournisseur</InputLabel>
              <Select value={form.fournisseurId} label="Fournisseur" onChange={(e) => setForm({...form, fournisseurId: e.target.value})}>
                <MenuItem value="">Aucun</MenuItem>
                {fournisseurs.map(f => <MenuItem key={f.id} value={f.id}>{f.nom}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSave} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#4f46e5' }}>{editingArticle ? 'Modifier' : 'Creer'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Articles;
