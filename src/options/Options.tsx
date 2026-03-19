import React, { useEffect, useState } from 'react';
import { Settings, History, Trash2, Star, CheckCircle2, Download, Upload } from 'lucide-react';
import { Button, Select } from '../components/ui';
import { useStorageState } from '../hooks/useStorageState';
import { historyManager, HistoryItem } from '../services/historyManager';
import { storageManager } from '../services/storageManager';

const Options = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'history'>('settings');
  const [theme, setTheme] = useStorageState('theme');
  const [targetLang, setTargetLang] = useStorageState('targetLanguage');
  const [enableTooltip, setEnableTooltip] = useStorageState('enableTooltip');
  const [autoProcess, setAutoProcess] = useStorageState('autoProcess');
  
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    if (activeTab === 'history') {
      historyManager.getHistory().then(setHistory);
    }
  }, [activeTab]);

  const handleClearHistory = async () => {
    if (confirm('Are you sure you want to clear all history?')) {
      await historyManager.clearHistory();
      setHistory([]);
    }
  };

  const handleRemoveItem = async (id: string) => {
    await historyManager.removeItem(id);
    setHistory(history.filter(h => h.id !== id));
  };

  const handleToggleFavorite = async (id: string) => {
    await historyManager.toggleFavorite(id);
    setHistory(history.map(h => h.id === id ? { ...h, isFavorite: !h.isFavorite } : h));
  };

  const exportHistory = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "open_eve_history.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Apple dark mode / auto detecting css classes isn't directly wired up in index.html in an extension out-of-the-box easily without a script, 
  // but we can toggle global body classes here or leave it to standard media queries.
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else if (theme === 'light') {
      document.body.classList.remove('dark');
    } else {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    }
  }, [theme]);

  if (theme === undefined) return null; // loading state

  return (
    <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans transition-colors">
      <div className="max-w-4xl mx-auto flex gap-8">
        
        {/* Sidebar */}
        <div className="w-64 shrink-0">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-4 sticky top-8">
            <h1 className="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6 px-4">
              Open Eve
            </h1>
            <nav className="flex flex-col gap-2">
              <button 
                onClick={() => setActiveTab('settings')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-semibold' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
              >
                <Settings className="w-5 h-5" /> Settings
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'history' ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-semibold' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
              >
                <History className="w-5 h-5" /> History & Favorites
              </button>
            </nav>
            
            <div className="mt-8 px-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs text-gray-400 text-center">Version 1.0.0<br/>Free & Open Source</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8 min-h-[500px]">
          {activeTab === 'settings' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="border-b border-gray-100 dark:border-gray-800 pb-4">
                <h2 className="text-2xl font-bold">Settings</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Configure your productivity tools.</p>
              </header>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Theme</label>
                  <Select value={theme} onChange={e => setTheme(e.target.value as any)} className="w-64">
                    <option value="system">System Default</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Default Target Language</label>
                  <Select value={targetLang} onChange={e => setTargetLang(e.target.value)} className="w-64">
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="ja">Japanese</option>
                    <option value="zh">Chinese</option>
                  </Select>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-6">
                  <div>
                    <h3 className="font-medium text-lg">On-Page Tooltip</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Show floating tools when you select text on a webpage.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={enableTooltip} onChange={e => setEnableTooltip(e.target.checked)} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-6">
                  <div>
                    <h3 className="font-medium text-lg">Auto Process</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Automatically run tasks without clicking the button.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={autoProcess} onChange={e => setAutoProcess(e.target.checked)} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <div>
                  <h2 className="text-2xl font-bold">History & Favorites</h2>
                  <p className="text-gray-500 dark:text-gray-400 mt-1">Your past translations and enhanced prompts.</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" icon={Download} onClick={exportHistory}>Export</Button>
                  <Button variant="danger" icon={Trash2} onClick={handleClearHistory}>Clear All</Button>
                </div>
              </header>

              <div className="space-y-4">
                {history.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <History className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>No history yet. Start using Open Eve!</p>
                  </div>
                ) : (
                  history.map(item => (
                    <div key={item.id} className="bg-gray-50 dark:bg-gray-950 rounded-xl p-4 border border-gray-200 dark:border-gray-800 flex gap-4">
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-semibold uppercase tracking-wider bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 px-2 py-1 rounded-md">
                            {item.actionType}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(item.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          <span className="font-semibold text-gray-900 dark:text-gray-200">Input:</span> {item.originalText}
                        </div>
                        <div className="text-sm line-clamp-2">
                          <span className="font-semibold text-green-600 dark:text-green-400">Output:</span> {item.outputText}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => handleToggleFavorite(item.id)} className={item.isFavorite ? 'text-yellow-500 hover:text-yellow-600' : ''}>
                          <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Options;
