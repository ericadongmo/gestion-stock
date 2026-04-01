import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Paper, Grid, Button, TextField, Select, MenuItem, FormControl, InputLabel, Card, CardContent, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Divider
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  PointOfSale as PosIcon, TrendingUp as TrendingUpIcon, Receipt as ReceiptIcon, Add as AddIcon, Delete as DeleteIcon, Calculate as CalculateIcon, FileDownload as ExportIcon
} from '@mui/icons-material';
import { caisseApi, articleApi, clientApi } from '../services/ApiService';
import { getCurrency, formatCurrency } from '../utils/currency';

const Caisse = () => {
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({ caTotal: 0, nbTransactions: 0, net: 0 });
  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState({ type: 'vente', montant: '', mode_paiement: 'especes', description: '', client_id: '' });
  const [articles, setArticles] = useState([]);
  const [clients, setClients] = useState([]);
  const [panier, setPanier] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState('');
  const [quantite, setQuantite] = useState(1);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [transactionsData, statsData, articlesData, clientsData] = await Promise.all([
        caisseApi.getAll(),
        caisseApi.getStats({ periode: 'today' }),
        articleApi.getAll(),
        clientApi.getAll()
      ]);
      setTransactions(transactionsData.reverse());
      setStats(statsData);
      setArticles(articlesData.filter(a => parseFloat(a.stock) > 0));
      setClients(clientsData);
    } catch (err) {
      console.error('Erreur chargement données:', err);
    }
  };

  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setForm({ type: 'vente', montant: '', mode_paiement: 'especes', description: '', client_id: '' });
    setPanier([]);
  };

  const addToPanier = () => {
    const article = articles.find(a => a.id === selectedArticle);
    if (article && quantite > 0) {
      const existing = panier.find(p => p.id === article.id);
      if (existing) {
        setPanier(panier.map(p => p.id === article.id ? { ...p, quantite: p.quantite + quantite } : p));
      } else {
        setPanier([...panier, { ...article, quantite }]);
      }
      setSelectedArticle('');
      setQuantite(1);
    }
  };

  const removeFromPanier = (id) => {
    setPanier(panier.filter(p => p.id !== id));
  };

  const totalPanier = panier.reduce((sum, item) => sum + (parseFloat(item.prix_vente) * item.quantite), 0);

  const handleSubmit = async () => {
    if (totalPanier > 0) {
      try {
        await caisseApi.create({
          type: 'vente',
          montant: totalPanier,
          mode_paiement: form.mode_paiement,
          description: form.description,
          client_id: form.client_id || null,
          articles: panier
        });
        await loadData();
        handleCloseDialog();
      } catch (err) {
        console.error('Erreur transaction:', err);
      }
    }
  };

  const handleVenteDirecte = async () => {
    if (form.montant > 0) {
      try {
        await caisseApi.create({
          type: 'vente',
          montant: parseFloat(form.montant),
          mode_paiement: form.mode_paiement,
          description: form.description,
          client_id: form.client_id || null,
          articles: []
        });
        await loadData();
        handleCloseDialog();
      } catch (err) {
        console.error('Erreur transaction:', err);
      }
    }
  };

  const handleExport = () => {
    window.open('http://localhost:5000/api/caisse/export/csv', '_blank');
  };

  const getModeLabel = (mode) => {
    const labels = { especes: 'Espèces', carte: 'Carte Bancaire', virement: 'Virement' };
    return labels[mode] || mode;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('fr-FR');
  };

  return (
    <Box className="page-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ width: 56, height: 56, borderRadius: 3, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PosIcon sx={{ color: 'white', fontSize: 32 }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>Caisse</Typography>
              <Typography variant="body2" color="text.secondary">Gestion des transactions et encaissement</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" startIcon={<ExportIcon />} onClick={handleExport} sx={{ borderRadius: 2 }}>Export Comptable</Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenDialog} sx={{ borderRadius: 2, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>Nouvelle Transaction</Button>
          </Box>
        </Box>
      </motion.div>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>CA Aujourd'hui</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>{formatCurrency(stats.caTotal)} {getCurrency()}</Typography>
                  </Box>
                  <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.5 }} />
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={4}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Transactions</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#4f46e5' }}>{stats.nbTransactions}</Typography>
                  </Box>
                  <ReceiptIcon sx={{ fontSize: 48, color: '#4f46e5', opacity: 0.5 }} />
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={4}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">Solde Net</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: stats.net >= 0 ? '#10b981' : '#ef4444' }}>{formatCurrency(stats.net)} {getCurrency()}</Typography>
                  </Box>
                  <CalculateIcon sx={{ fontSize: 48, color: '#4f46e5', opacity: 0.5 }} />
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ p: 2, background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Transactions Récentes</Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Montant</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Mode Paiement</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.slice(0, 20).map((t) => (
                  <TableRow key={t.id} hover>
                    <TableCell>{formatDate(t.date)}</TableCell>
                    <TableCell>
                      <Typography sx={{ px: 1.5, py: 0.5, borderRadius: 1, display: 'inline-block', fontSize: '0.75rem', fontWeight: 600, bgcolor: t.type === 'vente' ? '#dcfce7' : t.type === 'retour' ? '#fef3c7' : '#fee2e2', color: t.type === 'vente' ? '#166534' : t.type === 'retour' ? '#92400e' : '#991b1b' }}>
                        {t.type === 'vente' ? 'Vente' : t.type === 'retour' ? 'Retour' : 'Dépense'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{formatCurrency(t.montant)} {getCurrency()}</TableCell>
                    <TableCell>{getModeLabel(t.mode_paiement)}</TableCell>
                    <TableCell>{t.description || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </motion.div>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>Nouvelle Transaction</DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Articles</Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Article</InputLabel>
                  <Select value={selectedArticle} label="Article" onChange={(e) => setSelectedArticle(e.target.value)}>
                    {articles.map(a => <MenuItem key={a.id} value={a.id}>{a.nom} - {parseFloat(a.prix_vente).toLocaleString('fr-FR')} {getCurrency()} ({a.stock} dispo)</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField type="number" size="small" label="Qté" value={quantite} onChange={(e) => setQuantite(parseInt(e.target.value) || 1)} sx={{ width: 100 }} />
                <Button variant="outlined" onClick={addToPanier}>Ajouter</Button>
              </Box>
              {panier.length > 0 && (
                <Paper sx={{ p: 2, bgcolor: '#f8fafc' }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Panier</Typography>
                  {panier.map(item => (
                    <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                      <Typography variant="body2">{item.nom} x {item.quantite}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(parseFloat(item.prix_vente) * item.quantite)} {getCurrency()}</Typography>
                        <IconButton size="small" onClick={() => removeFromPanier(item.id)}><DeleteIcon fontSize="small" /></IconButton>
                      </Box>
                    </Box>
                  ))}
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                    <Typography sx={{ fontWeight: 700, color: '#10b981' }}>{formatCurrency(totalPanier)} {getCurrency()}</Typography>
                  </Box>
                </Paper>
              )}
            </Grid>
            <Grid item xs={12} md={5}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Details Transaction</Typography>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Type</InputLabel>
                <Select value={form.type} label="Type" onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <MenuItem value="vente">Vente</MenuItem>
                  <MenuItem value="retour">Retour</MenuItem>
                  <MenuItem value="depense">Dépense</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Mode Paiement</InputLabel>
                <Select value={form.mode_paiement} label="Mode Paiement" onChange={(e) => setForm({ ...form, mode_paiement: e.target.value })}>
                  <MenuItem value="especes">Espèces</MenuItem>
                  <MenuItem value="carte">Carte Bancaire</MenuItem>
                  <MenuItem value="virement">Virement</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Client (optionnel)</InputLabel>
                <Select value={form.client_id} label="Client (optionnel)" onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                  <MenuItem value="">Client occasionnel</MenuItem>
                  {clients.map(c => <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>)}
                </Select>
              </FormControl>
              <TextField fullWidth label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} sx={{ mb: 2 }} />
              {panier.length > 0 ? (
                <Button fullWidth variant="contained" size="large" onClick={handleSubmit} sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}>Valider: {formatCurrency(totalPanier)} {getCurrency()}</Button>
              ) : (
                <TextField fullWidth type="number" label="Montant" value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} sx={{ mb: 2 }} />
              )}
              {panier.length === 0 && form.montant > 0 && (
                <Button fullWidth variant="contained" size="large" onClick={handleVenteDirecte} sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}>Valider: {formatCurrency(parseFloat(form.montant || 0))} {getCurrency()}</Button>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions><Button onClick={handleCloseDialog}>Annuler</Button></DialogActions>
      </Dialog>
    </Box>
  );
};

export default Caisse;
