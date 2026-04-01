import React, { useState, useEffect } from 'react';
import { Container, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Box, TextField, Select, MenuItem, FormControl, InputLabel, Grid } from '@mui/material';
import { ArrowUpward as ArrowUpIcon, ArrowDownward as ArrowDownIcon, Inventory as InventoryIcon } from '@mui/icons-material';
import ApiService from '../services/ApiService';

const MouvementStock = () => {
  const [mouvements, setMouvements] = useState([]);
  const [articles, setArticles] = useState([]);
  const [filterArticle, setFilterArticle] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [articlesData, receptionsData, livraisonsData] = await Promise.all([
        ApiService.get('/articles'),
        ApiService.get('/receptions'),
        ApiService.get('/livraisons'),
      ]);
      setArticles(articlesData);

      const receptions = receptionsData.map(r => ({
        ...r,
        type: 'Entree',
        typeColor: 'success',
        date: r.dateReception,
        articleId: r.lignes && r.lignes.length > 0 ? r.lignes[0].articleId : null,
        articleNom: r.lignes && r.lignes.length > 0 
          ? articlesData.find(a => a.id === r.lignes[0].articleId)?.nom || 'Inconnu'
          : 'Inconnu',
      }));

      const livraisons = livraisonsData.map(l => ({
        ...l,
        type: 'Sortie',
        typeColor: 'error',
        date: l.dateLivraison,
        articleId: null,
        articleNom: 'Sortie diverse',
      }));

      let all = [...receptions, ...livraisons].sort((a, b) => new Date(b.date) - new Date(a.date));
      setMouvements(all);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const filteredMouvements = mouvements.filter(m => {
    if (filterArticle && m.articleId !== filterArticle) return false;
    if (filterType && m.type !== filterType) return false;
    return true;
  });

  const totalEntrees = filteredMouvements.filter(m => m.type === 'Entree').reduce((sum, m) => sum + m.quantite, 0);
  const totalSorties = filteredMouvements.filter(m => m.type === 'Sortie').reduce((sum, m) => sum + m.quantite, 0);

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <InventoryIcon sx={{ color: 'white' }} />
        </Box>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>Mouvements de Stock</Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth size="small">
            <InputLabel>Filtrer par article</InputLabel>
            <Select value={filterArticle} label="Filtrer par article" onChange={(e) => setFilterArticle(e.target.value)}>
              <MenuItem value="">Tous les articles</MenuItem>
              {articles.map(a => <MenuItem key={a.id} value={a.id}>{a.nom} ({a.reference})</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={4}>
          <FormControl fullWidth size="small">
            <InputLabel>Type de mouvement</InputLabel>
            <Select value={filterType} label="Type de mouvement" onChange={(e) => setFilterType(e.target.value)}>
              <MenuItem value="">Tous les types</MenuItem>
              <MenuItem value="Entree">Entrees</MenuItem>
              <MenuItem value="Sortie">Sorties</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
        <Chip icon={<ArrowUpIcon />} label={`Total entrees: ${totalEntrees}`} color="success" sx={{ fontWeight: 600 }} />
        <Chip icon={<ArrowDownIcon />} label={`Total sorties: ${totalSorties}`} color="error" sx={{ fontWeight: 600 }} />
        <Chip label={`Net: ${totalEntrees - totalSorties}`} sx={{ fontWeight: 600, bgcolor: '#f8fafc' }} />
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Article</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Quantite</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Reference</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredMouvements.map((m, index) => (
              <TableRow key={index} hover>
                <TableCell>{new Date(m.date).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>{m.articleNom}</TableCell>
                <TableCell>
                  <Chip label={m.type} color={m.typeColor} size="small" icon={m.type === 'Entree' ? <ArrowUpIcon /> : <ArrowDownIcon />} />
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{m.quantite}</TableCell>
                <TableCell>{m.reference || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default MouvementStock;
