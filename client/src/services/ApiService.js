const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  getToken() {
    return localStorage.getItem('token');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const token = this.getToken();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }

    return data;
  }

  get(endpoint) {
    return this.request(endpoint);
  }

  post(endpoint, body) {
    return this.request(endpoint, { method: 'POST', body });
  }

  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

const api = new ApiService(API_BASE_URL);

export const articleApi = {
  getAll: (params) => api.get(`/articles${params ? '?' + new URLSearchParams(params).toString() : ''}`),
  getById: (id) => api.get(`/articles/${id}`),
  create: (data) => api.post('/articles', data),
  update: (id, data) => api.put(`/articles/${id}`, data),
  delete: (id) => api.delete(`/articles/${id}`),
  getAlerte: () => api.get('/articles/alerte'),
  getValorisation: () => api.get('/articles/valorisation'),
  updateStock: (id, data) => api.put(`/articles/${id}/stock`, data),
};

export const clientApi = {
  getAll: () => api.get('/clients'),
  getById: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
};

export const fournisseurApi = {
  getAll: () => api.get('/fournisseurs'),
  getById: (id) => api.get(`/fournisseurs/${id}`),
  create: (data) => api.post('/fournisseurs', data),
  update: (id, data) => api.put(`/fournisseurs/${id}`, data),
  delete: (id) => api.delete(`/fournisseurs/${id}`),
};

export const commandeFournisseurApi = {
  getAll: () => api.get('/commandes-fournisseur'),
  getById: (id) => api.get(`/commandes-fournisseur/${id}`),
  getNonReceptionnees: () => api.get('/commandes-fournisseur/non-receptionnees'),
  create: (data) => api.post('/commandes-fournisseur', data),
  update: (id, data) => api.put(`/commandes-fournisseur/${id}`, data),
  delete: (id) => api.delete(`/commandes-fournisseur/${id}`),
};

export const receptionApi = {
  getAll: () => api.get('/receptions'),
  getById: (id) => api.get(`/receptions/${id}`),
  getNonFacturees: () => api.get('/receptions/non-facturees'),
  create: (data) => api.post('/receptions', data),
  delete: (id) => api.delete(`/receptions/${id}`),
};

export const factureFournisseurApi = {
  getAll: () => api.get('/factures-fournisseur'),
  getById: (id) => api.get(`/factures-fournisseur/${id}`),
  getImpayees: () => api.get('/factures-fournisseur/impayees'),
  lierReception: (data) => api.post('/factures-fournisseur/lier-reception', data),
  ajouterPaiement: (id, data) => api.post(`/factures-fournisseur/${id}/paiement`, data),
};

export const devisApi = {
  getAll: () => api.get('/devis'),
  getById: (id) => api.get(`/devis/${id}`),
  getEnCours: () => api.get('/devis/en-cours'),
  create: (data) => api.post('/devis', data),
  updateStatut: (id, data) => api.put(`/devis/${id}/statut`, data),
  delete: (id) => api.delete(`/devis/${id}`),
};

export const commandeClientApi = {
  getAll: () => api.get('/commandes-client'),
  getById: (id) => api.get(`/commandes-client/${id}`),
  getNonLivrees: () => api.get('/commandes-client/non-livrees'),
  create: (data) => api.post('/commandes-client', data),
  marquerLivree: (id) => api.put(`/commandes-client/${id}/livree`, {}),
  delete: (id) => api.delete(`/commandes-client/${id}`),
};

export const livraisonApi = {
  getAll: () => api.get('/livraisons'),
  getById: (id) => api.get(`/livraisons/${id}`),
  getNonFacturees: () => api.get('/livraisons/non-facturees'),
  create: (data) => api.post('/livraisons', data),
  marquerFacturee: (id) => api.put(`/livraisons/${id}/facturee`, {}),
  delete: (id) => api.delete(`/livraisons/${id}`),
};

export const factureClientApi = {
  getAll: () => api.get('/factures-client'),
  getById: (id) => api.get(`/factures-client/${id}`),
  getImpayees: () => api.get('/factures-client/impayees'),
  create: (data) => api.post('/factures-client', data),
  marquerPayee: (id, data) => api.put(`/factures-client/${id}/payee`, data),
  delete: (id) => api.delete(`/factures-client/${id}`),
};

export const caisseApi = {
  getAll: (params) => api.get(`/caisse${params ? '?' + new URLSearchParams(params).toString() : ''}`),
  getToday: () => api.get('/caisse/today'),
  getStats: (params) => api.get(`/caisse/stats?${new URLSearchParams(params).toString()}`),
  getCaJournalier: () => api.get('/caisse/ca-journalier'),
  getById: (id) => api.get(`/caisse/${id}`),
  create: (data) => api.post('/caisse', data),
  delete: (id) => api.delete(`/caisse/${id}`),
  exportCsv: () => api.get('/caisse/export/csv'),
};

export const mouvementStockApi = {
  getAll: (params) => api.get(`/mouvements-stock${params ? '?' + new URLSearchParams(params).toString() : ''}`),
  getById: (id) => api.get(`/mouvements-stock/${id}`),
  create: (data) => api.post('/mouvements-stock', data),
};

export const regularisationApi = {
  getAll: () => api.get('/regularisations'),
  getById: (id) => api.get(`/regularisations/${id}`),
  create: (data) => api.post('/regularisations', data),
};

export const typeArticleApi = {
  getAll: () => api.get('/types'),
  create: (data) => api.post('/types', data),
  delete: (id) => api.delete(`/types/${id}`),
};

export const uniteMesureApi = {
  getAll: () => api.get('/unites'),
  create: (data) => api.post('/unites', data),
  delete: (id) => api.delete(`/unites/${id}`),
};

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export default api;
