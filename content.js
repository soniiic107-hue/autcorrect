// AutoCorrect with Google Docs support (EXPERIMENTAL)
(function() {
  'use strict';
  
  if (window.autocorrectInit) return;
  window.autocorrectInit = true;

  let enabled = true;
  let tooltip = null;
  let timer = null;
  let statusDiv = null;
  let isGoogleDocs = false;
  let docsObserver = null;

  // Detect Google Docs
  function detectGoogleDocs() {
    isGoogleDocs = location.hostname === 'docs.google.com' && location.pathname.includes('/document/');
    if (isGoogleDocs) {
      console.log('[AutoCorrect] Google Docs detected - activating experimental mode');
      initGoogleDocsMode();
    }
    return isGoogleDocs;
  }

  // Create status indicator
  function createStatus() {
    statusDiv = document.createElement('div');
    statusDiv.id = 'ac-status';
    statusDiv.style.cssText = `
      position: fixed;
      bottom: 10px;
      right: 10px;
      background: #333;
      color: white;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 12px;
      z-index: 999999;
      font-family: sans-serif;
      transition: background 0.3s;
    `;
    statusDiv.textContent = 'AutoCorrect: Ready';
    document.body.appendChild(statusDiv);
  }

  function setStatus(msg, color = '#333') {
    if (statusDiv) {
      statusDiv.textContent = isGoogleDocs ? 'AutoCorrect [Docs]: ' + msg : 'AutoCorrect: ' + msg;
      statusDiv.style.background = color;
    }
    console.log('[AutoCorrect]', msg);
  }

  // Text-to-Speech
  function speak(text) {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel(); // Stop any current speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.lang = 'en-US';
      speechSynthesis.speak(utterance);
    }
  }

  // Create tooltip
  tooltip = document.createElement('div');
  tooltip.className = 'ac-tooltip';
  tooltip.style.cssText = `
    position: absolute;
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 12px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 999999;
    display: none;
    min-width: 200px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    animation: ac-fade-in 0.2s ease;
  `;
  document.body.appendChild(tooltip);

  createStatus();

  // ============== GOOGLE DOCS MODE ==============
  
  function initGoogleDocsMode() {
    setStatus('Docs mode active', '#0066cc');
    
    // Add floating check button
    const checkBtn = document.createElement('button');
    checkBtn.id = 'ac-docs-check';
    checkBtn.innerHTML = '🔍 Check';
    checkBtn.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: #1a73e8;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      z-index: 999999;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    `;
    checkBtn.onclick = checkGoogleDocs;
    document.body.appendChild(checkBtn);

    // Auto-check on selection change
    document.addEventListener('selectionchange', debounce(() => {
      if (!enabled) return;
      const selection = window.getSelection();
      const text = selection.toString().trim();
      if (text.length > 10 && text.length < 500) {
        setStatus('Selected ' + text.length + ' chars', '#666');
      }
    }, 500));
  }

  async function checkGoogleDocs() {
    // Method 1: Try to get selected text
    const selection = window.getSelection();
    let text = selection.toString().trim();
    
    // Method 2: If no selection, try to get all text from the document
    if (!text) {
      text = extractGoogleDocsText();
    }
    
    if (!text || text.length < 3) {
      setStatus('No text found - select text first', '#cc6600');
      return;
    }
    
    setStatus('Checking ' + text.length + ' chars...', '#0066cc');
    
    try {
      const errors = await checkText(text);
      if (errors.length === 0) {
        setStatus('No errors found!', '#00cc66');
        speak('No spelling errors found');
        return;
      }
      
      // Show errors in popup
      showGoogleDocsErrors(errors, text);
    } catch(err) {
      setStatus('Error: ' + err.message, '#cc0000');
    }
  }

  // Extract text from Google Docs canvas
  function extractGoogleDocsText() {
    let text = '';
    
    // Try multiple methods
    
    // Method A: Look for kix-lineview elements
    const lineViews = document.querySelectorAll('.kix-lineview');
    if (lineViews.length > 0) {
      lineViews.forEach(line => {
        text += line.textContent + '\n';
      });
      return text.trim();
    }
    
    // Method B: Get from the main editor container
    const editor = document.querySelector('.kix-appview-editor');
    if (editor) {
      return editor.textContent.trim();
    }
    
    // Method C: Get all text content
    const body = document.querySelector('.kix-page-content-wrapper');
    if (body) {
      return body.textContent.trim();
    }
    
    return '';
  }

  function showGoogleDocsErrors(errors, originalText) {
    // Create floating panel
    let panel = document.getElementById('ac-docs-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'ac-docs-panel';
      panel.style.cssText = `
        position: fixed;
        top: 150px;
        right: 20px;
        width: 300px;
        max-height: 400px;
        background: white;
        border: 1px solid #dadce0;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 999999;
        overflow-y: auto;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;
      document.body.appendChild(panel);
    }
    
    let html = `
      <div style="padding: 16px; border-bottom: 1px solid #dadce0; display: flex; justify-content: space-between; align-items: center;">
        <strong style="color: #d93025;">⚠️ Found ${errors.length} errors</strong>
        <button onclick="this.parentElement.parentElement.style.display='none'" style="background: none; border: none; cursor: pointer; font-size: 18px;">×</button>
      </div>
    `;
    
    errors.forEach((err, i) => {
      html += `
        <div style="padding: 12px 16px; border-bottom: 1px solid #f0f0f0;" data-error-idx="${i}">
          <div style="margin-bottom: 8px;">
            <span style="color: #d93025; text-decoration: line-through;">${err.word}</span>
            <span style="color: #188038; font-weight: bold;"> → ${err.fix}</span>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="ac-docs-fix" data-word="${err.word}" data-fix="${err.fix}" style="flex: 1; padding: 6px; background: #1a73e8; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
              ✓ Fix
            </button>
            <button class="ac-docs-speak" data-word="${err.word}" data-fix="${err.fix}" style="padding: 6px 12px; background: #f1f3f4; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
              🔊
            </button>
          </div>
        </div>
      `;
    });
    
    html += `
      <div style="padding: 12px; text-align: center; color: #5f6368; font-size: 11px;">
        Click "Fix" to copy correction to clipboard
      </div>
    `;
    
    panel.innerHTML = html;
    panel.style.display = 'block';
    
    // Add event listeners
    panel.querySelectorAll('.ac-docs-fix').forEach(btn => {
      btn.onclick = () => {
        const fix = btn.dataset.fix;
        navigator.clipboard.writeText(fix);
        btn.textContent = '✓ Copied!';
        btn.style.background = '#188038';
        setTimeout(() => {
          btn.textContent = '✓ Fix';
          btn.style.background = '#1a73e8';
        }, 1500);
      };
    });
    
    panel.querySelectorAll('.ac-docs-speak').forEach(btn => {
      btn.onclick = () => {
        speak(`${btn.dataset.word} should be ${btn.dataset.fix}`);
      };
    });
    
    // Auto-read first error
    if (errors.length > 0) {
      speak(`Found ${errors.length} errors. First: ${errors[0].word} should be ${errors[0].fix}`);
    }
    
    setStatus(`${errors.length} errors - click Fix to copy`, '#cc6600');
  }

  // ============== STANDARD MODE ==============

  function isTextEl(el) {
    return el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' || el.isContentEditable);
  }

  async function checkText(text) {
    const response = await chrome.runtime.sendMessage({
      action: 'checkSpelling',
      text: text
    });
    
    if (!response.success) {
      throw new Error(response.error || 'Unknown error');
    }
    
    return response.errors;
  }

  function highlight(el, errors) {
    if (el.isContentEditable) {
      el.querySelectorAll('.ac-error').forEach(span => {
        const text = document.createTextNode(span.textContent);
        span.parentNode.replaceChild(text, span);
      });
    } else {
      el.style.borderBottom = '';
    }
    
    if (!errors.length) {
      setStatus('No errors', '#00cc66');
      return;
    }
    
    if (!el.isContentEditable) {
      el.style.borderBottom = '2px solid #ff4444';
      el.onclick = (ev) => showInputSuggestions(ev, el, errors);
      return;
    }
    
    let html = el.innerHTML;
    errors.reverse().forEach(e => {
      const before = html.substring(0, e.pos);
      const after = html.substring(e.pos + e.word.length);
      html = before + `<span class="ac-error" style="border-bottom: 2px wavy #ff4444; cursor: pointer; background: rgba(255,68,68,0.1);" data-word="${e.word}" data-fix="${e.fix}">${e.word}</span>` + after;
    });
    if (html !== el.innerHTML) {
      el.innerHTML = html;
      el.querySelectorAll('.ac-error').forEach(span => {
        span.onclick = (ev) => showTip(ev, span);
      });
    }
  }

  function showTip(ev, span) {
    ev.stopPropagation();
    const word = span.dataset.word;
    const fix = span.dataset.fix;
    
    tooltip.innerHTML = `
      <div style="margin-bottom: 8px; font-weight: bold; color: #333;">
        ❌ ${word} → ✅ ${fix}
      </div>
      <div style="display: flex; gap: 8px; margin-bottom: 8px;">
        <button id="ac-fix-btn" style="flex: 1; padding: 6px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;">
          ✓ Accept
        </button>
        <button id="ac-speak-btn" style="padding: 6px 12px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer;">
          🔊
        </button>
      </div>
    `;
    
    tooltip.style.display = 'block';
    tooltip.style.left = (ev.pageX - 50) + 'px';
    tooltip.style.top = (ev.pageY + 20) + 'px';
    
    speak(`${word} should be ${fix}`);
    
    document.getElementById('ac-fix-btn').onclick = () => {
      span.textContent = fix;
      span.style.borderBottom = '';
      span.style.background = '';
      tooltip.style.display = 'none';
      setStatus('Fixed!', '#00cc66');
      speak(`Changed to ${fix}`);
    };
    
    document.getElementById('ac-speak-btn').onclick = () => {
      speak(`${word} should be ${fix}`);
    };
  }

  function showInputSuggestions(ev, el, errors) {
    ev.stopPropagation();
    const text = el.value;
    const rect = el.getBoundingClientRect();
    const clickX = ev.clientX - rect.left;
    const charWidth = rect.width / text.length;
    const clickPos = Math.floor(clickX / charWidth);
    
    const error = errors.find(e => clickPos >= e.pos && clickPos <= e.pos + e.word.length) || errors[0];
    if (!error) return;
    
    tooltip.innerHTML = `
      <div style="margin-bottom: 8px; font-weight: bold; color: #333;">
        ❌ ${error.word} → ✅ ${error.fix}
      </div>
      <div style="display: flex; gap: 8px; margin-bottom: 8px;">
        <button id="ac-fix-input-btn" style="flex: 1; padding: 6px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;">
          ✓ Accept
        </button>
        <button id="ac-speak-input-btn" style="padding: 6px 12px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer;">
          🔊
        </button>
      </div>
    `;
    
    tooltip.style.display = 'block';
    tooltip.style.left = ev.pageX + 'px';
    tooltip.style.top = (ev.pageY + 20) + 'px';
    
    speak(`${error.word} should be ${error.fix}`);
    
    document.getElementById('ac-fix-input-btn').onclick = () => {
      const before = el.value.substring(0, error.pos);
      const after = el.value.substring(error.pos + error.word.length);
      el.value = before + error.fix + after;
      tooltip.style.display = 'none';
      setStatus('Fixed!', '#00cc66');
      speak(`Changed to ${error.fix}`);
    };
    
    document.getElementById('ac-speak-input-btn').onclick = () => {
      speak(`${error.word} should be ${error.fix}`);
    };
  }

  function onInput(e) {
    if (!enabled || isGoogleDocs) return;
    const el = e.target;
    if (!isTextEl(el)) return;
    
    setStatus('Typing...', '#333');
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const text = el.value || el.textContent;
      if (text.length < 3) {
        setStatus('Ready', '#333');
        return;
      }
      try {
        const errors = await checkText(text);
        highlight(el, errors);
      } catch(err) {
        setStatus('Error: ' + err.message, '#cc0000');
      }
    }, 1500);
  }

  // Utility
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Init
  detectGoogleDocs();
  
  document.addEventListener('input', onInput);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.ac-tooltip') && !e.target.classList.contains('ac-error')) {
      tooltip.style.display = 'none';
    }
  });

  chrome.storage.local.get(['enabled'], r => {
    enabled = r.enabled !== false;
    setStatus(enabled ? (isGoogleDocs ? 'Docs mode ready' : 'Ready') : 'Disabled', enabled ? '#333' : '#666');
  });
  
  chrome.runtime.onMessage.addListener(req => {
    if (req.action === 'toggle') {
      enabled = req.enabled;
      setStatus(enabled ? (isGoogleDocs ? 'Docs mode ready' : 'Ready') : 'Disabled', enabled ? '#333' : '#666');
    }
  });

  console.log('[AutoCorrect] Initialized' + (isGoogleDocs ? ' (Google Docs mode)' : ''));
})();
