import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Grid, Alert, TableContainer,
} from '@mui/material';
import {
  Add as AddIcon, Payment as PaymentIcon, Receipt as ReceiptIcon,
} from '@mui/icons-material';
import ApiService from '../services/ApiService';
import { getCurrency, formatCurrency } from '../utils/currency';

const FacturesFournisseur = () => {
  const [factures, setFactures] = useState([]);
  const [receptions, setReceptions] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [open, setOpen] = useState(false);
  const [openPaiement, setOpenPaiement] = useState(false);
  const [selectedFacture, setSelectedFacture] = useState(null);
  const [form, setForm] = useState({ receptionId: '', numeroFactureFournisseur: '', dateEcheance: '' });
  const [paiementForm, setPaiementForm] = useState({ montant: '', modePaiement: 'VIREMENT', reference: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [facturesData, receptionsData, fournisseursData] = await Promise.all([
        ApiService.get('/factures-fournisseur'),
        ApiService.get('/receptions'),
        ApiService.get('/fournisseurs'),
      ]);
      setFactures(facturesData);
      const nonFacturees = receptionsData.filter(r => r.statut !== 'FACTUREE');
      setReceptions(nonFacturees);
      setFournisseurs(fournisseursData);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleSubmit = async () => {
    try {
      const reception = await ApiService.get(`/receptions/${form.receptionId}`);
      if (reception) {
        const factureData = {
          receptionId: form.receptionId,
          numeroFactureFournisseur: form.numeroFactureFournisseur,
          dateEcheance: form.dateEcheance,
          totalTTC: reception.totalHT * 1.18,
          montantRestant: reception.totalHT * 1.18,
          statut: 'NON_PAYEE',
        };
        await ApiService.post('/factures-fournisseur', factureData);
        await ApiService.put(`/receptions/${form.receptionId}`, { statut: 'FACTUREE' });
        loadData();
        setForm({ receptionId: '', numeroFactureFournisseur: '', dateEcheance: '' });
        setOpen(false);
      }
    } catch (err) {
      console.error('Error creating facture:', err);
    }
  };

  const handlePaiement = async () => {
    try {
      await ApiService.post(`/factures-fournisseur/${selectedFacture.id}/paiements`, {
        montant: parseFloat(paiementForm.montant),
        modePaiement: paiementForm.modePaiement,
        reference: paiementForm.reference,
        datePaiement: new Date().toISOString().split('T')[0],
      });
      loadData();
      setPaiementForm({ montant: '', modePaiement: 'VIREMENT', reference: '' });
      setSelectedFacture(null);
      setOpenPaiement(false);
    } catch (err) {
      console.error('Error adding paiement:', err);
    }
  };

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'NON_PAYEE': return 'error';
      case 'PAYEE_PARTIELLEMENT': return 'warning';
      case 'PAYEE': return 'success';
      default: return 'default';
    }
  };

  const getStatutLabel = (statut) => {
    switch (statut) {
      case 'NON_PAYEE': return 'Non payée';
      case 'PAYEE_PARTIELLEMENT': return 'Payée partiellement';
      case 'PAYEE': return 'Payée';
      default: return statut;
    }
  };

  return (
    <Box className="page-container">
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 48, height: 48, borderRadius: 2, bgcolor: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ReceiptIcon sx={{ color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Factures Fournisseur</Typography>
            <Typography variant="body2" color="text.secondary">{factures.length} facture(s)</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Nouvelle Facture</Button>
      </Box>

      {receptions.length === 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>Aucune réception non facturée.</Alert>
      )}

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>N° Facture</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Fournisseur</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>N° Facture Fournisseur</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date Échéance</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Total TTC</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Restant</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {factures.map((facture) => {
              const fournisseur = fournisseurs.find(f => f.id === facture.fournisseurId);
              return (
                <TableRow key={facture.id} hover>
                  <TableCell sx={{ fontWeight: 500 }}>{facture.numero}</TableCell>
                  <TableCell>{fournisseur ? fournisseur.nom : 'N/A'}</TableCell>
                  <TableCell>{facture.numeroFactureFournisseur || '-'}</TableCell>
                  <TableCell>{new Date(facture.dateEcheance).toLocaleDateString()}</TableCell>
                  <TableCell sx={{ color: '#6366f1', fontWeight: 600 }}>{formatCurrency(facture.totalTTC)} {getCurrency()}</TableCell>
                  <TableCell sx={{ color: '#f59e0b', fontWeight: 600 }}>{formatCurrency(facture.montantRestant)} {getCurrency()}</TableCell>
                  <TableCell><Chip label={getStatutLabel(facture.statut)} color={getStatutColor(facture.statut)} size="small" /></TableCell>
                  <TableCell sx={{ textAlign: 'center' }}>
                    <IconButton size="small" color="success" onClick={() => { setSelectedFacture(facture); setOpenPaiement(true); }} disabled={facture.statut === 'PAYEE'}><PaymentIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="info"><ReceiptIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#6366f1', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>Nouvelle Facture Fournisseur</DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField select fullWidth label="Réception" value={form.receptionId} onChange={(e) => setForm({ ...form, receptionId: e.target.value })}>
              {receptions.map((reception) => {
                const fournisseur = fournisseurs.find(f => f.id === reception.fournisseurId);
                return (<MenuItem key={reception.id} value={reception.id}>{reception.numero} - {fournisseur ? fournisseur.nom : 'N/A'} - {formatCurrency(reception.totalTTC)} {getCurrency()}</MenuItem>);
              })}
            </TextField>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField fullWidth label="N° Facture Fournisseur" value={form.numeroFactureFournisseur} onChange={(e) => setForm({ ...form, numeroFactureFournisseur: e.target.value })} />
              <TextField fullWidth type="date" label="Date Échéance" value={form.dateEcheance} onChange={(e) => setForm({ ...form, dateEcheance: e.target.value })} InputLabelProps={{ shrink: true }} />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={() => setOpen(false)} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#6366f1' }}>Créer Facture</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openPaiement} onClose={() => setOpenPaiement(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#10b981', color: 'white', py: 2.5, fontSize: '1.25rem', textAlign: 'center' }}>Paiement - Facture {selectedFacture?.numero}</DialogTitle>
        <DialogContent sx={{ mt: 3, p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="body2" color="text.secondary">Montant restant: {formatCurrency(selectedFacture?.montantRestant)} {getCurrency()}</Typography>
            <TextField fullWidth type="number" label="Montant" value={paiementForm.montant} onChange={(e) => setPaiementForm({ ...paiementForm, montant: e.target.value })} />
            <TextField select fullWidth label="Mode de paiement" value={paiementForm.modePaiement} onChange={(e) => setPaiementForm({ ...paiementForm, modePaiement: e.target.value })}>
              <MenuItem value="VIREMENT">Virement</MenuItem>
              <MenuItem value="CHEQUE">Chèque</MenuItem>
              <MenuItem value="ESPECES">Espèces</MenuItem>
              <MenuItem value="CARTE">Carte bancaire</MenuItem>
            </TextField>
            <TextField fullWidth label="Référence" value={paiementForm.reference} onChange={(e) => setPaiementForm({ ...paiementForm, reference: e.target.value })} placeholder="N°有害チェッック, référence virement..." />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
          <Button onClick={() => setOpenPaiement(false)} variant="outlined" sx={{ px: 4, py: 1.5 }}>Annuler</Button>
          <Button onClick={handlePaiement} variant="contained" sx={{ px: 4, py: 1.5, bgcolor: '#10b981' }}>Enregistrer Paiement</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FacturesFournisseur;