SENTINEL ROBOT MONITORING WEBSITE

Run locally:
1. Install Python 3.10+
2. Open a terminal in this folder.
3. Create and activate a virtual environment:
   Windows: py -m venv .venv
            .venv\\Scripts\\activate
   macOS/Linux: python3 -m venv .venv
                source .venv/bin/activate
4. Install dependencies: pip install -r requirements.txt
5. Start: python app.py
6. Open http://127.0.0.1:5000

The website includes a dashboard, chatbot, and controls for changing dummy
battery, gas, helmet, and vest readings. No API key is needed. This initial
chatbot uses rule-based responses, not an LLM yet. Replace the dummy values
and backend functions with live model/sensor/robot data when available.

Safety note: gas threshold is for demonstration only, not a real safety limit.
Do not rely on an LLM for alarms, emergency stops, or safety interlocks.
