const $ = id => document.getElementById(id);

function message(t, who) {
  const d = document.createElement("div");
  d.className = "bubble " + who;
  d.textContent = t;
  $("chat").append(d);
  $("chat").scrollTop = $("chat").scrollHeight;
}

function speak(text) {
  if (!$("voice-replies").checked || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US"; // Change to "ar-EG" for Egyptian Arabic voice output.
  utterance.rate = 1;
  window.speechSynthesis.speak(utterance);
}

async function ask(q) {
  if (!q.trim()) return;
  message(q, "user");
  $("message").value = "";
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message: q})
    });
    const j = await r.json();
    message(j.reply, "bot");
    speak(j.reply);
  } catch (err) {
    const errorText = "I couldn't reach the Sentinel server. Please check that it is running.";
    message(errorText, "bot");
    speak(errorText);
  }
}

$("form").addEventListener("submit", e => {
  e.preventDefault();
  ask($("message").value);
});

async function refresh() {
  const r = await fetch("/api/status");
  const x = await r.json();
  $("issues").textContent = x.safety.issues + " issues";
  $("safety-note").textContent = x.safety.issues
    ? x.safety.workers_without_helmets + " missing helmets · " + x.safety.workers_without_vests + " missing vests"
    : "No PPE violations reported";
  $("gas").textContent = x.gas.connected ? x.gas.value : "—";
  $("gas-note").textContent = x.gas.connected ? x.gas.name + " · " + x.gas.state : "Sensor disconnected";
  $("battery").textContent = x.hardware.battery;
  $("temp").textContent = x.hardware.temperature;
  $("vision").textContent = x.safety.issues ? "WARNING" : "NORMAL";
  $("sensor").textContent = x.gas.state.toUpperCase();
  $("updated").textContent = new Date(x.updated).toLocaleTimeString();
}

[["bs","bl","%"],["gs","gl"," ppm"],["hs","hl",""],["vs","vl",""]].forEach(([a,b,s]) =>
  $(a).addEventListener("input", e => $(b).textContent = e.target.value + s)
);

$("apply").addEventListener("click", async () => {
  const p = {
    battery: $("bs").value,
    gas: $("gs").value,
    helmets: $("hs").value,
    vests: $("vs").value
  };
  await fetch("/api/demo", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(p)
  });
  await refresh();
  const note = "Simulation readings updated. Ask me about the new robot status.";
  message(note, "bot");
  speak(note);
});

// Speech recognition works best in current Chrome/Edge on localhost or HTTPS.
const micButton = $("mic");
const voiceStatus = $("voice-status");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let commandRecognition = null;
let wakeRecognition = null;
let wakeEnabled = false;
let commandActive = false;

function setStatus(text) {
  voiceStatus.textContent = text;
}

function makeRecognition({continuous = false, interim = true} = {}) {
  const rec = new SpeechRecognition();
  rec.lang = "en-US"; // Set to "ar-EG" for Egyptian Arabic recognition.
  rec.continuous = continuous;
  rec.interimResults = interim;
  return rec;
}

if (!SpeechRecognition) {
  micButton.disabled = true;
  $("wake-word").disabled = true;
  micButton.title = "Speech recognition is not supported in this browser";
  setStatus("Voice recognition is unsupported in this browser. Try Chrome or Edge.");
} else {
  commandRecognition = makeRecognition({continuous: false, interim: false});
  commandRecognition.onstart = () => {
    commandActive = true;
    micButton.classList.add("recording");
    setStatus("Listening for your question…");
  };
  commandRecognition.onresult = event => {
    const transcript = Array.from(event.results)
      .map(result => result[0].transcript).join(" ").trim();
    if (transcript) {
      $("message").value = transcript;
      setStatus("I heard: “" + transcript + "”. Sending it to Sentinel…");
      ask(transcript);
    }
  };
  commandRecognition.onerror = event => {
    setStatus(event.error === "not-allowed"
      ? "Microphone permission was blocked. Allow microphone access in your browser."
      : "Voice input error: " + event.error);
  };
  commandRecognition.onend = () => {
    commandActive = false;
    micButton.classList.remove("recording");
    if (wakeEnabled) startWakeListening();
    else if (!voiceStatus.textContent.startsWith("Voice input error"))
      setStatus("Ready. Tap the microphone or say “Hi Moni” if wake listening is enabled.");
  };

  wakeRecognition = makeRecognition({continuous: true, interim: true});
  wakeRecognition.onresult = event => {
    let heard = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      heard += event.results[i][0].transcript + " ";
    }
    if (/\b(hi|hey)\s+moni\b/i.test(heard)) {
      wakeRecognition.stop();
      setStatus("Hi! Moni is awake. Ask your question now.");
      speak("Hi! I'm listening. What can I help you with?");
      setTimeout(() => {
        try { commandRecognition.start(); }
        catch (e) { setStatus("Please wait a moment, then say “Hi Moni” again."); }
      }, 500);
    }
  };
  wakeRecognition.onerror = event => {
    if (wakeEnabled && event.error === "not-allowed") {
      wakeEnabled = false;
      $("wake-word").checked = false;
      setStatus("Microphone permission was blocked. Allow it in your browser, then enable Hi Moni again.");
    } else if (wakeEnabled && event.error !== "no-speech") {
      setStatus("Wake-word listening issue: " + event.error);
    }
  };
  wakeRecognition.onend = () => {
    if (wakeEnabled && !commandActive) {
      setTimeout(startWakeListening, 700);
    }
  };

  function startWakeListening() {
    if (!wakeEnabled || commandActive) return;
    try {
      wakeRecognition.start();
      setStatus("Listening for “Hi Moni”… Keep this page open.");
    } catch (e) {
      // The recognizer may still be transitioning between sessions.
    }
  }

  micButton.addEventListener("click", () => {
    if (wakeEnabled) {
      wakeEnabled = false;
      $("wake-word").checked = false;
      try { wakeRecognition.stop(); } catch (e) {}
    }
    try { commandRecognition.start(); }
    catch (e) { setStatus("The microphone is already starting. Please wait."); }
  });

  $("wake-word").addEventListener("change", () => {
    wakeEnabled = $("wake-word").checked;
    if (wakeEnabled) {
      setStatus("Starting wake-word listening. Allow microphone access if asked.");
      try { wakeRecognition.start(); }
      catch (e) { setStatus("Please wait, then enable Hi Moni again."); }
    } else {
      try { wakeRecognition.stop(); } catch (e) {}
      setStatus("Wake phrase is off. You can still tap the microphone.");
    }
  });
}

refresh();
