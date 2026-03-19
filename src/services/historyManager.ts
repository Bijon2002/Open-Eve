import { storageManager } from './storageManager';

export interface HistoryItem {
  id: string;
  actionType: 'translate' | 'enhance' | 'grammar' | 'rewrite' | 'summarize' | 'explain';
  originalText: string;
  outputText: string;
  timestamp: number;
  isFavorite: boolean;
}

export class HistoryManager {
  async addItem(item: Omit<HistoryItem, 'id' | 'timestamp' | 'isFavorite'>): Promise<HistoryItem> {
    const defaultItem: HistoryItem = {
      ...item,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      timestamp: Date.now(),
      isFavorite: false,
    };

    const history = await this.getHistory();
    history.unshift(defaultItem);
    
    // limit max history items to prevent quota issues
    if (history.length > 100) {
      history.pop();
    }
    await storageManager.set('history', history);
    return defaultItem;
  }

  async getHistory(): Promise<HistoryItem[]> {
    return await storageManager.get('history') || [];
  }

  async clearHistory(): Promise<void> {
    await storageManager.set('history', []);
  }

  async removeItem(id: string): Promise<void> {
    let history = await this.getHistory();
    history = history.filter(item => item.id !== id);
    await storageManager.set('history', history);
  }

  async toggleFavorite(id: string): Promise<void> {
    let history = await this.getHistory();
    const index = history.findIndex(item => item.id === id);
    if (index !== -1) {
      history[index].isFavorite = !history[index].isFavorite;
      await storageManager.set('history', history);
    }
  }
}

export const historyManager = new HistoryManager();
