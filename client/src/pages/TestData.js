import React from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import ArticleService from '../services/ArticleService';
import FournisseurService from '../services/FournisseurService';
import CommandeFournisseurService from '../services/CommandeFournisseurService';
import ReceptionService from '../services/ReceptionService';

const TestData = () => {
  const createTestData = () => {
    try {
      // Créer un fournisseur de test
      const fournisseurTest = {
        nom: "Parfums du Cameroun",
        email: "contact@parfumscameroun.cm",
        telephone: "699123456",
        adresse: "Douala, Cameroun"
      };
      FournisseurService.create(fournisseurTest);

      // Créer un article de test
      const articleTest = {
        reference: "PARF001",
        nom: "Eau de Parfum Chanel N°5",
        prixAchat: 25000,
        prixVente: 45000,
        uniteMesure: "flacon",
        stock: 50,
        seuilAlerte: 10
      };
      ArticleService.create(articleTest);

      // Créer une commande fournisseur CONFIRMEE
      const commandeTest = {
        fournisseurId: "1", // Sera remplacé par l'ID réel du fournisseur
        lignes: [{
          articleId: "1", // Sera remplacé par l'ID réel de l'article
          quantite: 20,
          prixUnitaireHT: 25000
        }]
      };

      // Récupérer les vrais IDs après création
      const fournisseurs = FournisseurService.getAll();
      const articles = ArticleService.getAll();

      if (fournisseurs.length > 0 && articles.length > 0) {
        commandeTest.fournisseurId = fournisseurs[0].id;
        commandeTest.lignes[0].articleId = articles[0].id;

        const commande = CommandeFournisseurService.create(commandeTest);
        CommandeFournisseurService.update(commande.id, { statut: 'CONFIRMEE' });

        // Créer une réception
        const receptionTest = {
          commandeId: commande.id,
          fournisseurId: commande.fournisseurId,
          lignes: [{
            articleId: articles[0].id,
            quantiteRecue: 20,
            prixUnitaireHT: 25000
          }]
        };
        ReceptionService.create(receptionTest);
      }

      alert('Données de test créées avec succès ! Rafraîchissez la page.');
      window.location.reload();
    } catch (error) {
      console.error('Erreur lors de la création des données de test:', error);
      alert('Erreur lors de la création des données de test.');
    }
  };

  const clearAllData = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer toutes les données ? Cette action est irréversible.')) {
      localStorage.clear();
      alert('Toutes les données ont été supprimées.');
      window.location.reload();
    }
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom>
        Données de Test
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        Cette page vous permet de créer des données de test pour vérifier le fonctionnement de l'application.
      </Alert>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Actions disponibles :
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={createTestData}
            startIcon={<RefreshIcon />}
          >
            Créer Données de Test
          </Button>

          <Button
            variant="outlined"
            color="error"
            onClick={clearAllData}
          >
            Supprimer Toutes les Données
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Workflow de test :
        </Typography>
        <Typography variant="body2" paragraph>
          1. Cliquez sur "Créer Données de Test" pour ajouter un fournisseur, un article, une commande confirmée et une réception.
        </Typography>
        <Typography variant="body2" paragraph>
          2. Allez dans "Réceptions" - vous devriez voir la commande dans la liste déroulante.
        </Typography>
        <Typography variant="body2" paragraph>
          3. Créez une réception depuis cette commande.
        </Typography>
        <Typography variant="body2" paragraph>
          4. Allez dans "Factures Fournisseur" - vous devriez voir la réception dans la liste déroulante.
        </Typography>
      </Paper>
    </Box>
  );
};

export default TestData;