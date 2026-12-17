const $=id=>document.getElementById(id);
function message(t,who){let d=document.createElement("div");d.className="bubble "+who;d.textContent=t;$("chat").append(d);$("chat").scrollTop=$("chat").scrollHeight}
async function ask(q){if(!q.trim())return;message(q,"user");$("message").value="";let r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q})});let j=await r.json();message(j.reply,"bot")}
$("form").addEventListener("submit",e=>{e.preventDefault();ask($("message").value)});
async function refresh(){let r=await fetch("/api/status"),x=await r.json();$("issues").textContent=x.safety.issues+" issues";$("safety-note").textContent=x.safety.issues?x.safety.workers_without_helmets+" missing helmets · "+x.safety.workers_without_vests+" missing vests":"No PPE violations reported";$("gas").textContent=x.gas.connected?x.gas.value:"—";$("gas-note").textContent=x.gas.connected?x.gas.name+" · "+x.gas.state:"Sensor disconnected";$("battery").textContent=x.hardware.battery;$("temp").textContent=x.hardware.temperature;$("vision").textContent=x.safety.issues?"WARNING":"NORMAL";$("sensor").textContent=x.gas.state.toUpperCase();$("updated").textContent=new Date(x.updated).toLocaleTimeString()}
[["bs","bl","%"],["gs","gl"," ppm"],["hs","hl",""],["vs","vl",""]].forEach(([a,b,s])=>$(a).addEventListener("input",e=>$(b).textContent=e.target.value+s));
$("apply").addEventListener("click",async()=>{let p={battery:$("bs").value,gas:$("gs").value,helmets:$("hs").value,vests:$("vs").value};await fetch("/api/demo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});await refresh();message("Simulation readings updated. Ask me about the new robot status.","bot")});
// Browser speech-to-text (Web Speech API). Works best in Chrome and Edge over HTTPS.
const micButton = $("mic");
const voiceStatus = $("voice-status");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
if (!SpeechRecognition) {
  micButton.disabled = true;
  micButton.title = "Speech recognition is not supported in this browser";
  voiceStatus.textContent = "Voice input is not supported here. Try the latest Google Chrome or Microsoft Edge.";
} else {
  recognition = new SpeechRecognition();
  recognition.lang = "en-US"; // Change to "ar-EG" for Egyptian Arabic voice input.
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.onstart = () => { micButton.classList.add("recording"); voiceStatus.textContent = "Listening… Speak now."; };
  recognition.onresult = event => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) transcript += event.results[i][0].transcript;
    $("message").value = transcript;
  };
  recognition.onerror = event => {
    voiceStatus.textContent = event.error === "not-allowed" ? "Microphone permission was blocked. Allow microphone access in your browser." : "Voice input error: " + event.error;
  };
  recognition.onend = () => { micButton.classList.remove("recording"); if (voiceStatus.textContent === "Listening… Speak now.") voiceStatus.textContent = "Speech captured. Review the text, then press send."; };
  micButton.addEventListener("click", () => {
    try { recognition.start(); } catch (e) { voiceStatus.textContent = "Voice recognition is already starting. Please wait."; }
  });
}

refresh();