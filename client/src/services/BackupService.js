// BackupService.js — export/import via l'API MySQL (pas localStorage)
import { caisseApi } from './ApiService';

class BackupService {
  /**
   * Télécharge l'export CSV de la caisse depuis le serveur
   */
  static async downloadCaisseCSV() {
    try {
      // L'endpoint /caisse/export/csv retourne un fichier CSV
      const token = localStorage.getItem('token');
      const response = await fetch(
        (process.env.REACT_APP_API_URL || 'http://localhost:5000/api') + '/caisse/export/csv',
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error('Erreur lors de l\'export');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `caisse_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      console.error('Export caisse failed:', error);
      throw error;
    }
  }
}

export default BackupService;