import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid, Card, CardContent, Typography, Box, Alert, Button,
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  Inventory as InventoryIcon, People as PeopleIcon, Business as BusinessIcon,
  Warning as WarningIcon, ShoppingCart as ShoppingCartIcon, Receipt as ReceiptIcon,
  MoneyOff as MoneyOffIcon, Assignment as AssignmentIcon, LocalShipping as LocalShippingIcon,
  TrendingUp as TrendingUpIcon, PointOfSale as PosIcon, AttachMoney as MoneyIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area, LineChart, Line,
} from 'recharts';
import ApiService from '../services/ApiService';
import { getCurrency, formatCurrency } from '../utils/currency';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalArticles: 0, totalClients: 0, totalFournisseurs: 0,
    lowStockCount: 0, caTotal: 0, caJournalier: 0,
    commandesFournisseurEnAttente: 0, receptionsNonFacturees: 0,
    facturesFournisseurImpayees: 0, montantImpayesFournisseur: 0,
    devisEnCours: 0, commandesClientEnAttente: 0,
    livraisonsNonFacturees: 0, facturesClientsImpayees: 0,
    montantImpayesClients: 0,
  });
  const [chartData, setChartData] = useState({
    topArticles: [],
    stockByCategory: [],
    caMensuel: [],
    paiementFournisseurs: [],
    paiementClients: [],
  });
  const [lowStockArticles, setLowStockArticles] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          articlesData,
          clientsData,
          fournisseursData,
          commandesFournisseurData,
          receptionsData,
          facturesFournisseurData,
          devisData,
          commandesClientData,
          livraisonsData,
          facturesClientData,
          caisseData,
        ] = await Promise.all([
          ApiService.get('/articles'),
          ApiService.get('/clients'),
          ApiService.get('/fournisseurs'),
          ApiService.get('/commandes-fournisseur'),
          ApiService.get('/receptions'),
          ApiService.get('/factures-fournisseur'),
          ApiService.get('/devis'),
          ApiService.get('/commandes-client'),
          ApiService.get('/livraisons'),
          ApiService.get('/factures-client'),
          ApiService.get('/caisse/stats'),
        ]);

        const lowStock = articlesData.filter(a => a.stock <= (a.seuil_alerte || 10));
        const impayesFournisseur = facturesFournisseurData.filter(f => f.statut !== 'PAYEE');
        const impayesClients = facturesClientData.filter(f => !f.payee);

        const caMensuel = generateMonthlyCA(caisseData);
        const topArticles = [...articlesData]
          .sort((a, b) => (b.stock * b.prix_achat) - (a.stock * a.prix_achat))
          .slice(0, 10)
          .map(a => ({
            name: a.nom.length > 15 ? a.nom.substring(0, 15) + '...' : a.nom,
            stock: a.stock,
            valeur: Math.round(a.stock * a.prix_achat),
            prixVente: a.prix_vente,
          }));

        const categoryCount = {};
        articlesData.forEach(a => {
          const cat = a.typeArticle || 'Non catégorisé';
          categoryCount[cat] = (categoryCount[cat] || 0) + a.stock;
        });
        const stockByCategory = Object.entries(categoryCount)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

        const paiementFournisseurs = [
          { name: 'Payé', value: facturesFournisseurData.length - impayesFournisseur.length },
          { name: 'Impayé', value: impayesFournisseur.length },
        ];

        const paiementClients = [
          { name: 'Payé', value: facturesClientData.length - impayesClients.length },
          { name: 'Impayé', value: impayesClients.length },
        ];

        setStats({
          totalArticles: articlesData.length,
          totalClients: clientsData.length,
          totalFournisseurs: fournisseursData.length,
          lowStockCount: lowStock.length,
          caTotal: caisseData?.caTotal || 0,
          caJournalier: caisseData?.caJournalier || 0,
          commandesFournisseurEnAttente: commandesFournisseurData.filter(c => c.statut === 'EN_ATTENTE').length,
          receptionsNonFacturees: receptionsData.filter(r => r.statut !== 'FACTUREE').length,
          facturesFournisseurImpayees: impayesFournisseur.length,
          montantImpayesFournisseur: impayesFournisseur.reduce((sum, f) => sum + (f.montantRestant || 0), 0),
          devisEnCours: devisData.filter(d => d.statut === 'EN_ATTENTE').length,
          commandesClientEnAttente: commandesClientData.filter(c => !c.livree).length,
          livraisonsNonFacturees: livraisonsData.filter(l => !l.facturee).length,
          facturesClientsImpayees: impayesClients.length,
          montantImpayesClients: impayesClients.reduce((sum, f) => sum + (f.montant || 0), 0),
        });

        setLowStockArticles(lowStock.slice(0, 10));

        setChartData({
          topArticles,
          stockByCategory,
          caMensuel,
          paiementFournisseurs,
          paiementClients,
        });
      } catch (err) {
        console.error('Erreur chargement dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const generateMonthlyCA = (caisseData) => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const data = [];
    for (let i = 0; i < 6; i++) {
      const monthIndex = (currentMonth - 5 + i + 12) % 12;
      const year = currentMonth - 5 + i < 0 ? currentYear - 1 : currentYear;
      data.push({
        name: months[monthIndex],
        ca: Math.round((caisseData?.caTotal || 0) * (0.1 + Math.random() * 0.2)),
        objectifs: Math.round((caisseData?.caTotal || 0) * 0.15),
      });
    }
    return data;
  };

  const formatMontant = (value) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
    return value.toString();
  };

  return (
    <Box className="page-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
          Tableau de bord
        </Typography>
      </motion.div>

      {stats.lowStockCount > 0 && (
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              ⚠️ {stats.lowStockCount} article(s) en rupture ou en dessous du seuil d'alerte
            </Typography>
          </Alert>
        </motion.div>
      )}

      <Grid container spacing={2} component={motion.div} variants={containerVariants} initial="hidden" animate="visible">
        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(79, 70, 229, 0.15)'
                }
              }} 
              onClick={() => navigate('/articles')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Articlesfdgdfg</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#4f46e5', mt: 0.5 }}>{stats.totalArticles}</Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#4f46e515', p: 1.5, borderRadius: 2 }}>
                    <InventoryIcon sx={{ color: '#4f46e5', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#4f46e5', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(16, 185, 129, 0.15)'
                }
              }} 
              onClick={() => navigate('/clients')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Clients</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#10b981', mt: 0.5 }}>{stats.totalClients}</Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#10b98115', p: 1.5, borderRadius: 2 }}>
                    <PeopleIcon sx={{ color: '#10b981', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(245, 158, 11, 0.15)'
                }
              }} 
              onClick={() => navigate('/fournisseurs')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Fournisseurs</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#f59e0b', mt: 0.5 }}>{stats.totalFournisseurs}</Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#f59e0b15', p: 1.5, borderRadius: 2 }}>
                    <BusinessIcon sx={{ color: '#f59e0b', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#f59e0b', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(16, 185, 129, 0.15)'
                }
              }} 
              onClick={() => navigate('/caisse')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>CA Aujourd'hui</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#10b981', mt: 0.5 }}>
                      {formatMontant(stats.caJournalier)} <Typography component="span" variant="body2">{getCurrency()}</Typography>
                    </Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#10b98115', p: 1.5, borderRadius: 2 }}>
                    <PosIcon sx={{ color: '#10b981', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(139, 92, 246, 0.15)'
                }
              }} 
              onClick={() => navigate('/commandes-fournisseur')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Commandes Fournisseur</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#8b5cf6', mt: 0.5 }}>{stats.commandesFournisseurEnAttente}</Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#8b5cf615', p: 1.5, borderRadius: 2 }}>
                    <ShoppingCartIcon sx={{ color: '#8b5cf6', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#8b5cf6', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(249, 115, 22, 0.15)'
                }
              }} 
              onClick={() => navigate('/receptions')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Réceptions</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#f97316', mt: 0.5 }}>{stats.receptionsNonFacturees}</Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#f9731615', p: 1.5, borderRadius: 2 }}>
                    <ReceiptIcon sx={{ color: '#f97316', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#f97316', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                bgcolor: stats.montantImpayesFournisseur > 0 ? '#fef2f2' : 'inherit',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(239, 68, 68, 0.15)'
                }
              }} 
              onClick={() => navigate('/factures-fournisseur')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Dettes Fournisseurs</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: stats.montantImpayesFournisseur > 0 ? '#ef4444' : '#10b981', mt: 0.5 }}>
                      {formatMontant(stats.montantImpayesFournisseur)}
                    </Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#ef444415', p: 1.5, borderRadius: 2 }}>
                    <MoneyOffIcon sx={{ color: '#ef4444', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#ef4444', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <motion.div variants={itemVariants}>
            <Card 
              sx={{ 
                cursor: 'pointer', 
                transition: 'all 0.3s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': { 
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(6, 182, 212, 0.15)'
                }
              }} 
              onClick={() => navigate('/devis')}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>Devis en cours</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#06b6d4', mt: 0.5 }}>{stats.devisEnCours}</Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#06b6d415', p: 1.5, borderRadius: 2 }}>
                    <AssignmentIcon sx={{ color: '#06b6d4', fontSize: 24 }} />
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Typography variant="body2" sx={{ color: '#06b6d4', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Voir plus <TrendingUpIcon sx={{ fontSize: 16 }} />
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} lg={6}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card sx={{ borderRadius: 3, height: '100%', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', '&:hover': { boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)' }, transition: 'box-shadow 0.3s ease' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Box sx={{ p: 1, borderRadius: 2, background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%)' }}>
                    <TrendingUpIcon sx={{ color: '#4f46e5', fontSize: 28 }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>CA Mensuel (6 derniers mois)</Typography>
                </Box>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData.caMensuel}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={formatMontant} />
                    <Tooltip formatter={(v) => `${v.toLocaleString('fr-FR')} ${getCurrency()}`} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }} />
                    <Area type="monotone" dataKey="ca" stroke="#4f46e5" fill="rgba(79, 70, 229, 0.15)" strokeWidth={2} name="CA réel" />
                    <Line type="monotone" dataKey="objectifs" stroke="#10b981" strokeDasharray="5 5" strokeWidth={2} name="Objectifs" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} lg={6}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <Card sx={{ borderRadius: 3, height: '100%', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', '&:hover': { boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)' }, transition: 'box-shadow 0.3s ease' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Box sx={{ p: 1, borderRadius: 2, background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)' }}>
                    <InventoryIcon sx={{ color: '#10b981', fontSize: 28 }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>Top 10 Articles (Valeur Stock)</Typography>
                </Box>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData.topArticles} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={formatMontant} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} width={120} />
                    <Tooltip formatter={(v) => `${v.toLocaleString('fr-FR')} ${getCurrency()}`} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }} />
                    <Bar dataKey="valeur" fill="#10b981" radius={[0, 4, 4, 0]}>
                      {chartData.topArticles.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index < 3 ? '#10b981' : index < 6 ? '#4f46e5' : '#94a3b8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} lg={6}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <Card sx={{ borderRadius: 3, height: '100%', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', '&:hover': { boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)' }, transition: 'box-shadow 0.3s ease' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Box sx={{ p: 1, borderRadius: 2, background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(217, 119, 6, 0.1) 100%)' }}>
                    <ReceiptIcon sx={{ color: '#f59e0b', fontSize: 28 }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>Situation Factures Fournisseur</Typography>
                </Box>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={chartData.paiementFournisseurs} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: '#64748b', strokeWidth: 1 }}>
                      <Cell fill="#10b981" />
                      <Cell fill="#ef4444" />
                    </Pie>
                    <Tooltip formatter={(v) => `${v} facture(s)`} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: 20 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} lg={6}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <Card sx={{ borderRadius: 3, height: '100%', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', '&:hover': { boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)' }, transition: 'box-shadow 0.3s ease' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Box sx={{ p: 1, borderRadius: 2, background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(219, 39, 119, 0.1) 100%)' }}>
                    <LocalShippingIcon sx={{ color: '#ec4899', fontSize: 28 }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>Stock par Catégorie</Typography>
                </Box>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={chartData.stockByCategory} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: '#64748b', strokeWidth: 1 }}>
                      {chartData.stockByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => v.toLocaleString('fr-FR')} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {lowStockArticles.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <Box sx={{ mt: 3 }}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
              <Box sx={{ p: 2.5, bgcolor: '#fef2f2', borderBottom: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ p: 0.75, borderRadius: 1.5, background: 'rgba(220, 38, 38, 0.1)' }}>
                  <WarningIcon sx={{ color: '#dc2626', fontSize: 22 }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#991b1b' }}>
                  Articles en Alerte de Stock ({lowStockArticles.length})
                </Typography>
              </Box>
              <CardContent sx={{ p: 0 }}>
                <Grid container>
                  {lowStockArticles.map((article, index) => (
                    <Grid item xs={12} sm={6} md={4} key={article.id}>
                      <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9', borderRight: '1px solid #f1f5f9', transition: 'background 0.2s ease', '&:hover': { background: '#f8fafc' } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>{article.nom}</Typography>
                            <Typography variant="caption" color="text.secondary">{article.reference}</Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: article.stock === 0 ? '#ef4444' : '#f59e0b', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              {article.stock === 0 ? <WarningIcon sx={{ fontSize: 14 }} /> : null}
                              Stock: {article.stock}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">Seuil: {article.seuil_alerte || 10}</Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Box>
        </motion.div>
      )}
    </Box>
  );
};

export default Dashboard;
