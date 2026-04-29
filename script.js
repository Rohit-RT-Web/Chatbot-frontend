let voiceEnabled = true;
const chatBox = document.getElementById("chatBox");

// Enter key support
function handleKey(e) {
  if (e.key === "Enter") {
    sendMessage();
  }
}

// Add message UI
function addMessage(text, className) {
  const msg = document.createElement("div");
  msg.classList.add("message", className);
  msg.innerText = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Typing animation
function showTyping() {
  const typing = document.createElement("div");
  typing.classList.add("message", "bot");
  typing.id = "typing";
  typing.innerText = "Typing...";
  chatBox.appendChild(typing);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTyping() {
  const typing = document.getElementById("typing");
  if (typing) typing.remove();
}

// Send message to backend
async function sendMessage() {
  const input = document.getElementById("userInput");
  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  showTyping();

  try {
    const res = await fetch(
      "https://chatbot-backend-o6yu.onrender.com/api/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      },
    );

    const data = await res.json();

    removeTyping();
    addMessage(data.reply, "bot");
    speak(data.reply); // 🔥 voice output
  } catch (error) {
    removeTyping();
    addMessage("Server error 😢 Please try again later.", "bot");
  }
}

// 🎤 Speech Recognition
function startListening() {
  const recognition = new (
    window.SpeechRecognition || window.webkitSpeechRecognition
  )();

  recognition.lang = "en-US";
  recognition.start();

  recognition.onstart = () => {
    console.log("Listening...");
  };

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    document.getElementById("userInput").value = text;
    sendMessage(); // auto send
  };

  recognition.onerror = (event) => {
    console.log("Error:", event.error);
  };
}

// 🔊 Text to Speech
function speak(text) {
  // 🔇 Voice OFF ho to kuch mat karo
  if (!voiceEnabled) return;

  // 🔇 Previous speech stop (important)
  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);

  let voices = speechSynthesis.getVoices();

  // 🧠 Agar voices load nahi hui abhi
  if (!voices.length) {
    speechSynthesis.onvoiceschanged = () => speak(text);
    return;
  }

  // 👉 Hindi voice dhundho
  const hindiVoice = voices.find(
    (v) => v.lang === "hi-IN" || v.name.toLowerCase().includes("hindi"),
  );

  if (hindiVoice) {
    speech.voice = hindiVoice;
    speech.lang = "hi-IN";
  } else {
    // ❗ fallback: selected voice use karo
    const selectedIndex = parseInt(
      document.getElementById("voiceSelect").value,
    );
    if (voices[selectedIndex]) {
      speech.voice = voices[selectedIndex];
      speech.lang = voices[selectedIndex].lang;
    } else {
      speech.lang = "en-US";
    }
  }

  // 🎛️ Voice tuning
  speech.rate = 0.9;
  speech.pitch = 1;

  speechSynthesis.speak(speech);
}
function toggleVoice() {
  voiceEnabled = !voiceEnabled;

  const btn = document.getElementById("voiceToggle");

  if (voiceEnabled) {
    btn.innerText = "🔊";
  } else {
    btn.innerText = "🔇";
    speechSynthesis.cancel(); // agar bol raha ho to stop
  }
}
const toggleBtn = document.getElementById("themeToggle");

toggleBtn.onclick = () => {
  document.body.classList.toggle("light");

  if (document.body.classList.contains("light")) {
    toggleBtn.innerText = "🌙";
  } else {
    toggleBtn.innerText = "☀️";
  }
};
