from flask import Flask, render_template, request, jsonify
from datetime import datetime, timezone
app = Flask(__name__)

data = {
 "safety":{"workers_detected":5,"workers_without_helmets":2,"workers_without_vests":1},
 "gas":{"connected":True,"name":"Carbon monoxide (CO)","value":12.0,"unit":"ppm","demo_threshold":25.0},
 "hardware":{"battery":78,"temperature":42.0,"robot":"Operational","motor":"Normal"},
 "updated":datetime.now(timezone.utc).isoformat()
}

def status():
 s,g,h=data["safety"],data["gas"],data["hardware"]
 issues=s["workers_without_helmets"]+s["workers_without_vests"]
 return {"safety":{**s,"issues":issues},"gas":{**g,"state":"unknown" if not g["connected"] else "warning" if g["value"]>=g["demo_threshold"] else "normal"},"hardware":h,"updated":data["updated"]}

def reply(q):
 q=q.lower(); x=status(); s,g,h=x["safety"],x["gas"],x["hardware"]
 if any(w in q for w in ["safety","helmet","vest","ppe","worker"]):
  if s["issues"]: return f"Yes. The vision system reports {s['workers_without_helmets']} worker(s) without a detected helmet and {s['workers_without_vests']} without a detected vest. Please verify and follow site safety procedures."
  return f"No PPE violations are currently reported. {s['workers_detected']} worker(s) detected."
 if any(w in q for w in ["gas","toxic","carbon monoxide","co","fume"]):
  if not g["connected"]: return "The gas sensor is disconnected. I cannot determine the current gas level."
  if g["state"]=="warning": return f"Warning: {g['name']} reads {g['value']} {g['unit']}, at or above the configured DEMO threshold. Use validated site alarm limits in real operation."
  return f"{g['name']} reads {g['value']} {g['unit']}, below the configured DEMO threshold. This alone does not certify the environment is safe."
 if any(w in q for w in ["battery","charge","power"]): return f"The robot battery is at {h['battery']}%."
 if any(w in q for w in ["temperature","hot","heat"]): return f"The reported robot temperature is {h['temperature']} °C."
 if any(w in q for w in ["robot","hardware","motor","status","working","health"]): return f"Robot: {h['robot']}. Motor: {h['motor']}. Battery: {h['battery']}%. Temperature: {h['temperature']} °C."
 return "Ask me about safety/PPE, toxic gas, battery, temperature, or robot hardware."

@app.get("/")
def home(): return render_template("index.html")
@app.get("/api/status")
def api_status(): return jsonify(status())
@app.post("/api/chat")
def chat():
 q=(request.json or {}).get("message","").strip()
 return jsonify({"reply":reply(q) if q else "Please type a question."})
@app.post("/api/demo")
def demo():
 p=request.json or {}
 for key, target, low, high in [("battery",("hardware","battery"),0,100),("gas",("gas","value"),0,1000),("helmets",("safety","workers_without_helmets"),0,100),("vests",("safety","workers_without_vests"),0,100)]:
  if key in p: data[target[0]][target[1]]=max(low,min(high,float(p[key])))
 data["updated"]=datetime.now(timezone.utc).isoformat()
 return jsonify(status())
if __name__=="__main__": app.run(debug=True)
