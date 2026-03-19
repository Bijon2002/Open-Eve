export type StorageData = {
  theme: 'light' | 'dark' | 'system';
  targetLanguage: string;
  apiKey?: string;
  enableTooltip: boolean;
  autoProcess: boolean;
  history: any[];
}

export const defaultSettings: StorageData = {
  theme: 'system',
  targetLanguage: 'es',
  enableTooltip: true,
  autoProcess: false,
  history: []
};

export class StorageManager {
  async get<K extends keyof StorageData>(key: K): Promise<StorageData[K]> {
    return new Promise((resolve) => {
      chrome.storage.local.get(key, (result) => {
        resolve(result[key] !== undefined ? result[key] : defaultSettings[key]);
      });
    });
  }

  async set<K extends keyof StorageData>(key: K, value: StorageData[K]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => {
        resolve();
      });
    });
  }

  async getAll(): Promise<StorageData> {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (result) => {
        resolve({ ...defaultSettings, ...result });
      });
    });
  }
}

export const storageManager = new StorageManager();
