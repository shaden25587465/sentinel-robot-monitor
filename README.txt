SENTINEL ROBOT MONITOR — VOICE ASSISTANT VERSION

Run locally:
1. Install Python 3.10+
2. pip install -r requirements.txt
3. python app.py
4. Open http://127.0.0.1:5000

Voice features:
- Speech-to-text: click the microphone and speak your question.
- Voice replies: enabled by default; uncheck "Speak answers aloud" to mute.
- Wake phrase: check "Enable Hi Moni wake phrase", allow microphone access, and say "Hi Moni". Sentinel will greet you and listen for your question.
- Keep the Sentinel browser tab open while wake phrase listening is enabled.
- Use the latest Google Chrome or Microsoft Edge. Speech recognition needs browser support and generally HTTPS; localhost is treated as secure.
- Default recognition and spoken-answer language is English (en-US). For Egyptian Arabic, change rec.lang and utterance.lang in static/script.js to ar-EG.

Important limitations:
- Browser-based wake phrase detection is not a dedicated always-on wake-word engine. It may stop if the browser suspends the tab, the device sleeps, or the browser speech service disconnects.
- This demo uses simulated robot readings and a rule-based chatbot. The gas threshold is for demonstration only, not a real safety limit. Do not use it as a real-world safety system.

Deploy on Render:
- Build command: pip install -r requirements.txt
- Start command: gunicorn app:app
