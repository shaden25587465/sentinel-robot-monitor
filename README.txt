SENTINEL ROBOT MONITOR — VOICE INPUT VERSION

Run locally:
1. Install Python 3.10+
2. pip install -r requirements.txt
3. python app.py
4. Open http://127.0.0.1:5000

Voice input:
- Open the site in the latest Google Chrome or Microsoft Edge.
- Click the microphone button and allow microphone access.
- Speak; the recognized words appear in the message box. Review and press send.
- The default recognition language is English (en-US). To use Egyptian Arabic, change recognition.lang in static/script.js to ar-EG.
- Browser speech recognition requires browser support and generally a secure HTTPS page (localhost is also treated as secure).

Deploy on Render:
- Build command: pip install -r requirements.txt
- Start command: gunicorn app:app

This project currently uses simulated robot readings and a rule-based chatbot. The gas threshold is for demonstration only, not a real safety limit. Do not use this demo as a real-world safety system.
