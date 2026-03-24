"""
AutoCorrect Backend Server
Uses DeepSeek API for spelling and grammar checking
Run: python3 backend.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for browser extension

# DeepSeek API Configuration
DEEPSEEK_API_KEY = 'sk-7bfdb88a49494348bc17149e82839693'
DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions'

@app.route('/check', methods=['POST'])
def check_text():
    """Check text for spelling and grammar errors using DeepSeek"""
    data = request.json
    text = data.get('text', '')
    
    if not text or len(text) < 3:
        return jsonify({'matches': []})
    
    try:
        # Call DeepSeek API
        response = requests.post(
            DEEPSEEK_API_URL,
            headers={
                'Authorization': f'Bearer {DEEPSEEK_API_KEY}',
                'Content-Type': 'application/json'
            },
            json={
                'model': 'deepseek-chat',
                'messages': [
                    {
                        'role': 'system',
                        'content': '''You are a spelling and grammar checker. 
Analyze the text and return a JSON array of errors found.
Each error should have:
- message: description of the error
- offset: starting position in the text
- length: length of the error text
- replacements: array of suggested corrections

Return ONLY valid JSON in this format:
{
  "matches": [
    {
      "message": "Spelling mistake",
      "offset": 5,
      "length": 4,
      "replacements": [{"value": "correct"}]
    }
  ]
}

If no errors found, return {"matches": []}'''
                    },
                    {
                        'role': 'user',
                        'content': f'Check this text for spelling and grammar errors: "{text}"'
                    }
                ],
                'temperature': 0.1,
                'max_tokens': 1000
            },
            timeout=10
        )
        
        response.raise_for_status()
        result = response.json()
        
        # Parse DeepSeek response
        content = result['choices'][0]['message']['content']
        
        # Extract JSON from response (handle markdown code blocks)
        import json
        import re
        
        # Try to find JSON in the response
        json_match = re.search(r'```json\s*(.*?)\s*```', content, re.DOTALL)
        if json_match:
            content = json_match.group(1)
        
        # Clean up the content
        content = content.strip()
        if content.startswith('```') and content.endswith('```'):
            content = content[3:-3].strip()
        
        try:
            parsed = json.loads(content)
            return jsonify(parsed)
        except json.JSONDecodeError:
            # If parsing fails, return empty matches
            return jsonify({'matches': []})
            
    except Exception as e:
        print(f'Error calling DeepSeek API: {e}')
        return jsonify({'matches': [], 'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'service': 'autocorrect-backend'})

if __name__ == '__main__':
    print('🚀 AutoCorrect Backend Server')
    print('📡 Using DeepSeek API')
    print('🌐 Server running at http://localhost:5000')
    print('Press Ctrl+C to stop')
    
    app.run(host='localhost', port=5000, debug=False)
