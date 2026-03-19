import React, { useEffect, useState } from 'react';
import { Sparkles, Languages, CheckCheck, RefreshCw, X, Copy, Check, FileText, MessageSquare } from 'lucide-react';
import { Button } from '../components/ui';
import { aiService } from '../services/aiService';
import { translationService } from '../services/translationService';
import { storageManager } from '../services/storageManager';

const ContentApp = () => {
  const [tooltipState, setTooltipState] = useState<{
    visible: boolean;
    x: number;
    y: number;
    text: string;
    isExpanded: boolean;
    result: string;
    loading: boolean;
    isInputHelper: boolean;
    focusedElement: HTMLElement | null;
  }>({ visible: false, x: 0, y: 0, text: '', isExpanded: false, result: '', loading: false, isInputHelper: false, focusedElement: null });

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleMouseUp = async (e: MouseEvent) => {
      const enabled = await storageManager.get('enableTooltip');
      if (!enabled) return;

      setTimeout(() => {
        const selection = window.getSelection();
        const text = selection?.toString().trim();
        
        if (tooltipState.isInputHelper && tooltipState.isExpanded) return;

        if (text && text.length > 0) {
          const range = selection?.getRangeAt(0);
          if (!range) return;
          const rect = range.getBoundingClientRect();
          
          setTooltipState(prev => ({
            ...prev,
            visible: true,
            text,
            x: rect.right + window.scrollX,
            y: rect.bottom + window.scrollY + 5,
            isExpanded: false,
            result: '',
            isInputHelper: false,
            focusedElement: null
          }));
        } else if (!tooltipState.isExpanded && !tooltipState.isInputHelper) {
          setTooltipState(prev => ({ ...prev, visible: false }));
        }
      }, 10);
    };

    const handleFocusIn = async (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (
        target && 
        (target.tagName === 'TEXTAREA' || 
        (target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'text') ||
        target.isContentEditable)
      ) {
        const enabled = await storageManager.get('enableTooltip');
        if (!enabled) return;
        
        const rect = target.getBoundingClientRect();
        setTooltipState(prev => ({
          ...prev,
          visible: true,
          text: '',
          x: rect.right + window.scrollX - 30,
          y: Math.max(0, rect.bottom + window.scrollY - 30),
          isExpanded: false,
          result: '',
          isInputHelper: true,
          focusedElement: target
        }));
      }
    };

    const handleFocusOut = (e: FocusEvent) => {
      setTimeout(() => {
        if (document.activeElement?.closest('#open-eve-root')) return;
        setTooltipState(prev => {
          if (prev.isInputHelper && !prev.isExpanded) return { ...prev, visible: false };
          return prev;
        });
      }, 200);
    };

    const messageListener = (msg: any) => {
      if (msg.type === 'CONTEXT_ACTION' || msg.type === 'KEYBOARD_ACTION') {
        const selection = window.getSelection();
        const fallbackText = selection?.toString().trim();
        const activeEl = document.activeElement as HTMLElement;
        const isInput = activeEl && (activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'INPUT' || activeEl.isContentEditable);

        let finalInputText = msg.text || fallbackText;
        if (!finalInputText && isInput) {
           finalInputText = (activeEl as HTMLInputElement).value || activeEl.innerText || '';
        }

        if (!finalInputText) return; // Do nothing if there's no text available.

        const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
        let x = window.innerWidth / 2;
        let y = window.innerHeight / 2;
        if (range) {
          const rect = range.getBoundingClientRect();
          x = rect.right + window.scrollX;
          y = rect.bottom + window.scrollY + 5;
        } else if (isInput) {
          const rect = activeEl.getBoundingClientRect();
          x = rect.right + window.scrollX - 30;
          y = rect.bottom + window.scrollY - 30;
        }

        setTooltipState(prev => ({
          ...prev,
          visible: true,
          text: finalInputText,
          x,
          y,
          isExpanded: true,
          result: '',
          isInputHelper: isInput,
          focusedElement: isInput ? activeEl : null
        }));
        
        // Auto process
        setTimeout(() => handleAction(msg.action, finalInputText), 50);
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    chrome.runtime.onMessage.addListener(messageListener);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      chrome.runtime.onMessage.removeListener(messageListener);
    };
  }, [tooltipState.isExpanded, tooltipState.isInputHelper]);

  const getInputText = () => {
    if (!tooltipState.focusedElement) return '';
    if (tooltipState.focusedElement instanceof HTMLInputElement || tooltipState.focusedElement instanceof HTMLTextAreaElement) {
      return tooltipState.focusedElement.value;
    }
    return tooltipState.focusedElement.innerText || '';
  };

  const setInputText = (newText: string) => {
    if (!tooltipState.focusedElement) return;
    if (tooltipState.focusedElement instanceof HTMLInputElement || tooltipState.focusedElement instanceof HTMLTextAreaElement) {
      tooltipState.focusedElement.value = newText;
      tooltipState.focusedElement.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      tooltipState.focusedElement.innerText = newText;
      tooltipState.focusedElement.dispatchEvent(new Event('input', { bubbles: true }));
    }
    closeTooltip();
  };

  const handleAction = async (action: string, overrideText?: string) => {
    setTooltipState(prev => ({ ...prev, isExpanded: true, loading: true }));
    let res = '';
    const textToProcess = overrideText || (tooltipState.isInputHelper ? getInputText() : tooltipState.text);

    if (!textToProcess) {
      setTooltipState(prev => ({ ...prev, loading: false, result: 'Please input or select text first.' }));
      return;
    }
    
    try {
      if (action === 'translate') {
        const targetLang = await storageManager.get('targetLanguage');
        res = await translationService.translate(textToProcess, targetLang);
      } else if (action === 'enhance') {
        const aiInfo = await aiService.enhancePrompt(textToProcess, 'professional');
        res = aiInfo.enhancedPrompt || '';
      } else if (action === 'grammar') {
        const aiInfo = await aiService.fixGrammar(textToProcess);
        res = aiInfo.grammarFixedText || '';
      } else if (action === 'rewrite') {
        const aiInfo = await aiService.rewriteText(textToProcess);
        res = aiInfo.rewrittenText || '';
      } else if (action === 'summarize') {
        const aiInfo = await aiService.summarizeText(textToProcess);
        res = aiInfo.summary || '';
      } else if (action === 'explain') {
        const aiInfo = await aiService.explainConcept(textToProcess);
        res = aiInfo.explanation || '';
      }
    } catch (e) {
      res = 'Error occurred.';
    }

    setTooltipState(prev => ({ ...prev, loading: false, result: res }));
  };

  const copyResult = () => {
    navigator.clipboard.writeText(tooltipState.result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const replaceOriginal = () => {
    setInputText(tooltipState.result);
  };

  const closeTooltip = () => {
    setTooltipState(prev => ({ ...prev, visible: false, isExpanded: false }));
    window.getSelection()?.removeAllRanges();
  };

  if (!tooltipState.visible) return null;

  return (
    <div 
      className="absolute z-[2147483647] transition-all duration-200"
      style={{ left: tooltipState.x, top: tooltipState.y }}
    >
      {!tooltipState.isExpanded ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-xl rounded-full p-1 flex gap-1 animate-in fade-in zoom-in duration-200">
          {tooltipState.isInputHelper ? (
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-blue-50 dark:bg-blue-900/40" onClick={() => handleAction('enhance')} title="Open Eve Helper">
              <Sparkles className="w-4 h-4 text-purple-600" />
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => handleAction('translate')} title="Translate">
                <Languages className="w-4 h-4 text-blue-500" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => handleAction('enhance')} title="Enhance">
                <Sparkles className="w-4 h-4 text-purple-500" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => handleAction('grammar')} title="Fix Grammar">
                <CheckCheck className="w-4 h-4 text-green-500" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => handleAction('rewrite')} title="Rewrite">
                <RefreshCw className="w-4 h-4 text-orange-500" />
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-2xl rounded-2xl p-4 w-[320px] animate-in fade-in zoom-in duration-200">
          <header className="flex items-center justify-between mb-3 border-b border-gray-100 dark:border-gray-800 pb-2">
            <h3 className="font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" /> Open Eve {tooltipState.isInputHelper && 'Helper'}
            </h3>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={closeTooltip}>
              <X className="w-4 h-4" />
            </Button>
          </header>

          {tooltipState.isInputHelper && tooltipState.result === '' && !tooltipState.loading && (
             <div className="grid grid-cols-2 gap-2 mb-3">
               <Button variant="secondary" size="sm" onClick={() => handleAction('enhance')}>Enhance</Button>
               <Button variant="secondary" size="sm" onClick={() => handleAction('grammar')}>Fix Grammar</Button>
               <Button variant="secondary" size="sm" onClick={() => handleAction('rewrite')}>Rewrite</Button>
               <Button variant="secondary" size="sm" onClick={() => handleAction('translate')}>Translate</Button>
             </div>
          )}
          
          <main className="text-sm text-gray-700 dark:text-gray-300 min-h-[60px] max-h-[200px] overflow-y-auto pr-1">
            {tooltipState.loading ? (
              <div className="flex items-center gap-2 text-gray-400 justify-center py-4">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </div>
            ) : (
              tooltipState.result && <div className="whitespace-pre-wrap">{tooltipState.result}</div>
            )}
          </main>
          
          {!tooltipState.loading && tooltipState.result && (
            <footer className="mt-3 flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
              <Button size="sm" variant="ghost" onClick={copyResult} icon={copied ? Check : Copy}>
                {copied ? 'Copied' : 'Copy'}
              </Button>
              {tooltipState.isInputHelper && (
                <Button size="sm" variant="primary" onClick={replaceOriginal}>
                  Replace Text
                </Button>
              )}
            </footer>
          )}
        </div>
      )}
    </div>
  );
};

export default ContentApp;
