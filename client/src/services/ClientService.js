// localStorage service for Clients
class ClientService {
  static STORAGE_KEY = 'gestion_stock_clients';

  static getAll() {
    const clients = localStorage.getItem(this.STORAGE_KEY);
    return clients ? JSON.parse(clients) : [];
  }

  static getById(id) {
    const clients = this.getAll();
    return clients.find(client => client.id === id);
  }

  static create(client) {
    const clients = this.getAll();
    const newClient = {
      ...client,
      id: Date.now().toString(), // Simple ID generation
      historiqueAchats: []
    };
    clients.push(newClient);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(clients));
    return newClient;
  }

  static update(id, updates) {
    const clients = this.getAll();
    const index = clients.findIndex(client => client.id === id);
    if (index !== -1) {
      clients[index] = { ...clients[index], ...updates };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(clients));
      return clients[index];
    }
    return null;
  }

  static delete(id) {
    const clients = this.getAll();
    const filteredClients = clients.filter(client => client.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredClients));
    return true;
  }
}

export default ClientService;