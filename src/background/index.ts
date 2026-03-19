console.log('Open Eve background service worker loaded.');

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: 'oe-translate', title: 'Translate with Open Eve', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'oe-enhance', title: 'Enhance Prompt', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'oe-grammar', title: 'Fix Grammar', contexts: ['selection', 'editable'] });
  chrome.contextMenus.create({ id: 'oe-rewrite', title: 'Rewrite', contexts: ['selection', 'editable'] });
  chrome.contextMenus.create({ id: 'oe-summarize', title: 'Summarize', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'oe-explain', title: 'Explain', contexts: ['selection'] });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab || !tab.id) return;
  const actionMap: Record<string, string> = {
    'oe-translate': 'translate',
    'oe-enhance': 'enhance',
    'oe-grammar': 'grammar',
    'oe-rewrite': 'rewrite',
    'oe-summarize': 'summarize',
    'oe-explain': 'explain'
  };
  
  const action = actionMap[info.menuItemId];
  if (action && info.selectionText) {
    chrome.tabs.sendMessage(tab.id, {
      type: 'CONTEXT_ACTION',
      action,
      text: info.selectionText
    }).catch(err => console.log('Could not send message to tab', err));
  }
});

chrome.commands.onCommand.addListener((command) => {
  if (command.startsWith('trigger-')) {
    const action = command.replace('trigger-', '');
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'KEYBOARD_ACTION',
          action
        }).catch(err => console.log('Could not send shortcut msg', err));
      }
    });
  }
});
