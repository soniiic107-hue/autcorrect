// Background script - handles API calls to avoid CORS issues
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'checkSpelling') {
    checkSpelling(request.text)
      .then(errors => sendResponse({ success: true, errors }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async
  }
});

async function checkSpelling(text) {
  const API_KEY = 'sk-7bfdb88a49494348bc17149e82839693';
  const API_URL = 'https://api.deepseek.com/v1/chat/completions';
  
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{
        role: 'system',
        content: 'You are a spell checker. Find spelling and grammar errors in the text and return ONLY a JSON array like: [{"word":"error","fix":"correction","pos":0}]. If no errors, return [].'
      }, {
        role: 'user',
        content: text
      }],
      temperature: 0
    })
  });
  
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  
  const data = await res.json();
  const content = data.choices[0].message.content;
  
  // Extract JSON from response
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  return [];
}
