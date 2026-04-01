import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Grid, IconButton, Chip } from '@mui/material';
import { Inventory as InventoryIcon, Edit as EditIcon, Save as SaveIcon, Warning as WarningIcon } from '@mui/icons-material';
import ApiService from '../services/ApiService';

const Regularisation = () => {
  const [articles, setArticles] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [stockReel, setStockReel] = useState('');
  const [motif, setMotif] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const articlesData = await ApiService.get('/articles');
      setArticles(articlesData);
    } catch (err) {
      console.error('Error loading articles:', err);
    }
  };

  const handleOpen = (article) => {
    setSelectedArticle(article);
    setStockReel(article.stock);
    setMotif('');
    setOpen(true);
    setSuccess('');
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedArticle(null);
    setStockReel('');
    setMotif('');
  };

  const handleSave = async () => {
    if (stockReel === '' || isNaN(stockReel)) {
      return;
    }

    const ecart = parseFloat(stockReel) - selectedArticle.stock;
    try {
      await ApiService.put(`/articles/${selectedArticle.id}`, { stock: parseFloat(stockReel) });
      loadArticles();
      setSuccess(`Stock mis à jour: ${selectedArticle.stock} -> ${stockReel} (écart: ${ecart > 0 ? '+' : ''}${ecart})`);
      setTimeout(() => { handleClose(); setSuccess(''); }, 1500);
    } catch (err) {
      console.error('Error updating stock:', err);
    }
  };

  const getStockColor = (stock, seuil) => {
    if (stock === 0) return '#ef4444';
    if (stock <= seuil) return '#f59e0b';
    return '#10b981';
  };

  const articlesEnAlerte = articles.filter(a => a.stock <= a.seuilAlerte);

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <InventoryIcon sx={{ color: 'white' }} />
        </Box>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>Regularisation de Stock</Typography>
          <Typography variant="body2" color="text.secondary">Ajustement du stock theorique selon l'inventaire reel</Typography>
        </Box>
      </Box>

      {articlesEnAlerte.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
          {articlesEnAlerte.length} article(s) en dessous du seuil d'alerte
        </Alert>
      )}

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Reference</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Nom</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Stock Theorique</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Seuil</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {articles.map((article) => (
              <TableRow key={article.id} hover>
                <TableCell sx={{ fontWeight: 500 }}>{article.reference}</TableCell>
                <TableCell>{article.nom}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: getStockColor(article.stock, article.seuilAlerte) }} />
                    <Typography sx={{ fontWeight: 600, color: getStockColor(article.stock, article.seuilAlerte) }}>{article.stock}</Typography>
                    <Typography variant="caption" color="text.secondary">{article.uniteMesure}</Typography>
                  </Box>
                </TableCell>
                <TableCell>{article.seuilAlerte}</TableCell>
                <TableCell>
                  <Chip 
                    label={article.stock === 0 ? 'Rupture' : article.stock <= article.seuilAlerte ? 'Alerte' : 'OK'}
                    size="small"
                    sx={{ 
                      bgcolor: article.stock === 0 ? '#fee2e2' : article.stock <= article.seuilAlerte ? '#fef3c7' : '#dcfce7',
                      color: article.stock === 0 ? '#dc2626' : article.stock <= article.seuilAlerte ? '#d97706' : '#16a34a',
                      fontWeight: 600
                    }}
                  />
                </TableCell>
                <TableCell sx={{ textAlign: 'center' }}>
                  <Button 
                    variant="outlined" 
                    size="small" 
                    startIcon={<EditIcon />}
                    onClick={() => handleOpen(article)}
                    sx={{ borderRadius: 2 }}
                  >
                    Regulariser
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#4f46e5', color: 'white' }}>
          Regularisation: {selectedArticle?.nom}
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Stock actuel (theorique): <strong>{selectedArticle?.stock}</strong> {selectedArticle?.uniteMesure}
          </Typography>
          <TextField
            fullWidth
            label="Stock reel (compte)"
            type="number"
            value={stockReel}
            onChange={(e) => setStockReel(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Motif de la regularisation"
            multiline
            rows={2}
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Entrez le motif de l'ajustement..."
          />
          {selectedArticle && stockReel !== '' && (
            <Box sx={{ mt: 2, p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
              <Typography variant="body2">
                <strong>Ecart:</strong> {parseFloat(stockReel) - selectedArticle.stock} {selectedArticle.uniteMesure}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Annuler</Button>
          <Button onClick={handleSave} variant="contained" startIcon={<SaveIcon />}>
            Valider
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Regularisation;
