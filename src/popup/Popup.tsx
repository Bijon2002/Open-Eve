import React, { useState } from 'react';
import { Languages, Sparkles, CheckCheck, RefreshCw, FileText, MessageSquare, Settings as SettingsIcon, Moon, Sun, Copy, Save, Trash2, Globe2 } from 'lucide-react';
import { Button, Textarea, Select } from '../components/ui';
import { usePersistedState } from '../hooks/usePersistedState';
import { aiService, EnhanceMode } from '../services/aiService';
import { translationService } from '../services/translationService';
import { historyManager } from '../services/historyManager';
import { storageManager } from '../services/storageManager';

type Tab = 'translate' | 'enhance' | 'grammar' | 'rewrite' | 'summarize' | 'explain';

const tabs: { id: Tab; label: string; icon: any }[] = [
  { id: 'translate', label: 'Translate', icon: Languages },
  { id: 'enhance', label: 'Enhance', icon: Sparkles },
  { id: 'grammar', label: 'Grammar', icon: CheckCheck },
  { id: 'rewrite', label: 'Rewrite', icon: RefreshCw },
  { id: 'summarize', label: 'Summarize', icon: FileText },
  { id: 'explain', label: 'Explain', icon: MessageSquare },
];

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ko', name: 'Korean' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
];

const enhanceModes: { id: EnhanceMode; label: string }[] = [
  { id: 'clearer', label: 'Clearer' },
  { id: 'shorter', label: 'Shorter' },
  { id: 'detailed', label: 'More Detailed' },
  { id: 'professional', label: 'Professional' },
  { id: 'beginner', label: 'Beginner Friendly' },
  { id: 'developer', label: 'Developer Focused' },
  { id: 'creative', label: 'Creative' },
  { id: 'academic', label: 'Academic' },
];

const Popup = () => {
  const [activeTab, setActiveTab] = usePersistedState<Tab>('oe_active_tab', 'translate');
  const [input, setInput] = usePersistedState('oe_input', '');
  const [output, setOutput] = usePersistedState('oe_output', '');
  const [loading, setLoading] = useState(false);
  const [targetLang, setTargetLang] = usePersistedState('oe_target_lang', 'es');
  const [enhanceMode, setEnhanceMode] = usePersistedState<EnhanceMode>('oe_enhance_mode', 'professional');

  const handleProcess = async () => {
    if (!input.trim()) return;
    setLoading(true);
    let result = '';
    
    try {
      if (activeTab === 'translate') {
        result = await translationService.translate(input, targetLang);
      } else if (activeTab === 'enhance') {
        const res = await aiService.enhancePrompt(input, enhanceMode);
        result = res.enhancedPrompt || '';
      } else if (activeTab === 'grammar') {
        const res = await aiService.fixGrammar(input);
        result = res.grammarFixedText || '';
      } else if (activeTab === 'rewrite') {
        const res = await aiService.rewriteText(input);
        result = res.rewrittenText || '';
      } else if (activeTab === 'summarize') {
        const res = await aiService.summarizeText(input);
        result = res.summary || '';
      } else if (activeTab === 'explain') {
        const res = await aiService.explainConcept(input);
        result = res.explanation || '';
      }
      
      setOutput(result);
      if (result) {
        historyManager.addItem({
          actionType: activeTab,
          originalText: input,
          outputText: result
        });
      }
    } catch(err) {
      setOutput('Error processing request.');
    }
    
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
  };

  const openOptions = () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL('options.html'));
    }
  };

  return (
    <div className="w-[420px] h-[550px] p-4 bg-white dark:bg-gray-950 flex flex-col antialiased">
      {/* Header */}
      <header className="flex items-center justify-between mb-4 select-none">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-md">
            <Globe2 className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Open Eve
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={openOptions} title="Settings">
            <SettingsIcon className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide shrink-0">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl min-w-[64px] transition-all ${
                isActive 
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-semibold shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-400'
              }`}
            >
              <tab.icon className="w-5 h-5 mb-1" />
              <span className="text-[10px] uppercase tracking-wide">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <main className="flex-1 flex flex-col gap-3 min-h-0">
        {/* Specific Controls per Tab */}
        {activeTab === 'translate' && (
          <div className="flex gap-2">
            <Select value={targetLang} onChange={e => setTargetLang(e.target.value)} className="flex-1">
              {languages.map(l => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </Select>
          </div>
        )}
        
        {activeTab === 'enhance' && (
          <div className="flex gap-2">
            <Select value={enhanceMode} onChange={e => setEnhanceMode(e.target.value as EnhanceMode)} className="flex-1">
              {enhanceModes.map(m => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </Select>
          </div>
        )}

        <div className="flex-1 flex flex-col gap-2 min-h-0">
          <Textarea 
            placeholder="Enter text here..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 min-h-[100px]"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleProcess();
              }
            }}
          />
          
          <Button 
            className="w-full shrink-0" 
            isLoading={loading} 
            onClick={handleProcess}
            icon={tabs.find(t => t.id === activeTab)?.icon}
          >
            {activeTab === 'translate' ? 'Translate' : 
             activeTab === 'enhance' ? 'Enhance Prompt' : 
             activeTab === 'grammar' ? 'Fix Grammar' : 
             activeTab === 'rewrite' ? 'Rewrite Text' : 
             activeTab === 'summarize' ? 'Summarize' : 'Explain Concept'}
          </Button>

          {output && (
            <div className="mt-2 flex-1 flex flex-col min-h-[120px] bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3 relative group">
              <div className="absolute top-2 right-2 flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <Button variant="secondary" size="icon" className="h-7 w-7" onClick={handleCopy} title="Copy result">
                  <Copy className="w-3 h-3" />
                </Button>
                <Button variant="secondary" size="icon" className="h-7 w-7" onClick={() => setOutput('')} title="Clear">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
              <div className="text-sm text-gray-800 dark:text-gray-200 overflow-y-auto pr-8 flex-1 whitespace-pre-wrap">
                {output}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Popup;
