import { useState, useEffect } from 'react';
import { storageManager, StorageData } from '../services/storageManager';

export function useStorageState<K extends keyof StorageData>(key: K) {
  const [state, setState] = useState<StorageData[K] | undefined>(undefined);

  useEffect(() => {
    storageManager.get(key).then(val => setState(val));
    
    // Listen for changes
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes[key]) {
        setState(changes[key].newValue);
      }
    };
    chrome.storage.local.onChanged.addListener(listener);
    return () => chrome.storage.local.onChanged.removeListener(listener);
  }, [key]);

  const setValue = async (value: StorageData[K]) => {
    setState(value);
    await storageManager.set(key, value);
  };

  return [state, setValue] as const;
}
