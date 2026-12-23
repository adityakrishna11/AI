if (location.protocol === "file:") {
    location.replace("http://127.0.0.1:8001/");
} else if (["127.0.0.1", "localhost"].includes(location.hostname) && location.port !== "8001") {
    location.replace("http://127.0.0.1:8001/");
}

const API = "/api";
const $ = (id) => document.getElementById(id);
const userText = $("user-input-text");
const aiText = $("ai-response-text");
let recorder;
let busy = false;
let selectedImage = null;
let selectedImageMime = "image/jpeg";
let cameraStream = null;
const languageSelect = $("language-select");
const countrySelect = $("country-select");
let clockTimer;
const savedLanguage = localStorage.getItem("absolute-ai-language") || "en";
if (languageSelect) {
    languageSelect.value = savedLanguage;
    languageSelect.onchange = () => {
        localStorage.setItem("absolute-ai-language", languageSelect.value);
    };
}

const accountKey = "absolute-ai-accounts";
const sessionKey = "absolute-ai-session";

function getAccounts() {
    try {
        return JSON.parse(localStorage.getItem(accountKey) || "[]");
    } catch {
        return [];
    }
}

function bytesToHex(bytes) {
    return [...bytes].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            hash: "SHA-256",
            salt: encoder.encode(salt),
            iterations: 150000,
        },
        key,
        256
    );
    return bytesToHex(new Uint8Array(bits));
}

function showAuthMode(mode) {
    const login = mode === "login";
    $("login-form").hidden = !login;
    $("register-form").hidden = login;
    $("login-tab").classList.toggle("active", login);
    $("register-tab").classList.toggle("active", !login);
    $("login-tab").setAttribute("aria-selected", String(login));
    $("register-tab").setAttribute("aria-selected", String(!login));
}

$("login-tab").onclick = () => showAuthMode("login");
$("register-tab").onclick = () => showAuthMode("register");

$("register-form").onsubmit = async (event) => {
    event.preventDefault();
    const name = $("register-name").value.trim();
    const username = $("register-username").value.trim().toLowerCase();
    const password = $("register-password").value;
    const error = $("register-error");
    error.textContent = "";
    if (!name || !username || password.length < 6) {
        error.textContent = "Enter your name, username, and a 6-character password.";
        return;
    }
    const accounts = getAccounts();
    if (accounts.some(account => account.username === username)) {
        error.textContent = "That username already exists.";
        return;
    }
    const salt = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const passwordHash = await hashPassword(password, salt);
    accounts.push({ name, username, salt, passwordHash });
    localStorage.setItem(accountKey, JSON.stringify(accounts));
    localStorage.setItem(sessionKey, JSON.stringify({ name, username }));
    openAppForUser(name);
};

$("login-form").onsubmit = async (event) => {
    event.preventDefault();
    const username = $("login-username").value.trim().toLowerCase();
    const password = $("login-password").value;
    const error = $("auth-error");
    error.textContent = "";
    const account = getAccounts().find(item => item.username === username);
    if (!account) {
        error.textContent = "Account not found.";
        return;
    }
    const passwordHash = await hashPassword(password, account.salt);
    if (passwordHash !== account.passwordHash) {
        error.textContent = "Incorrect password.";
        return;
    }
    localStorage.setItem(sessionKey, JSON.stringify({
        name: account.name,
        username: account.username,
    }));
    openAppForUser(account.name);
};

function openAppForUser(name) {
    $("auth-screen").hidden = true;
    $("account-btn").textContent = name;
    $("account-btn").title = `${name} — Sign out`;
}

function restoreSession() {
    try {
        const session = JSON.parse(localStorage.getItem(sessionKey) || "null");
        if (session?.name) openAppForUser(session.name);
    } catch {}
}

$("account-btn").onclick = () => {
    if (!localStorage.getItem(sessionKey)) return;
    const confirmed = window.confirm("Sign out of ABSOLUTE AI?");
    if (!confirmed) return;
    localStorage.removeItem(sessionKey);
    $("auth-screen").hidden = false;
    $("account-btn").textContent = "Guest";
    showAuthMode("login");
};

restoreSession();

const themeToggle = $("theme-toggle");
const savedTheme = localStorage.getItem("absolute-ai-dark-theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
}
if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(document.body.classList.contains("dark-theme")));
    themeToggle.onclick = () => {
        const enabled = document.body.classList.toggle("dark-theme");
        themeToggle.setAttribute("aria-pressed", String(enabled));
        localStorage.setItem("absolute-ai-dark-theme", enabled ? "dark" : "light");
    };
}

function currentLocationContext() {
    const countrySelect = $("country-select");
    const value = countrySelect?.value || "Asia/Kolkata|India";
    const [timezone, country] = value.split("|");
    return { country, timezone };
}

const welcomeMessages = {
    en: "Hello, I am ABSOLUTE AI, your personal voice assistant. I am ready to help you.",
    ml: "നമസ്കാരം, ഞാൻ ABSOLUTE AI ആണ്, നിങ്ങളുടെ വ്യക്തിപരമായ വോയ്സ് അസിസ്റ്റന്റ്. ഞാൻ സഹായിക്കാൻ തയ്യാറാണ്.",
    hi: "नमस्ते, मैं ABSOLUTE AI हूँ, आपका व्यक्तिगत वॉयस असिस्टेंट। मैं आपकी मदद के लिए तैयार हूँ।",
    ta: "வணக்கம், நான் ABSOLUTE AI, உங்கள் தனிப்பட்ட குரல் உதவியாளர். உங்களுக்கு உதவ நான் தயார்.",
    te: "నమస్కారం, నేను ABSOLUTE AI, మీ వ్యక్తిగత వాయిస్ అసిస్టెంట్. నేను సహాయం చేయడానికి సిద్ధంగా ఉన్నాను.",
    kn: "ನಮಸ್ಕಾರ, ನಾನು ABSOLUTE AI, ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಧ್ವನಿ ಸಹಾಯಕ. ನಾನು ಸಹಾಯ ಮಾಡಲು ಸಿದ್ಧನಿದ್ದೇನೆ."
};

function introduceAssistant() {
    const language = languageSelect?.value || "en";
    const welcome = welcomeMessages[language] || welcomeMessages.en;
    if ($("chat-messages").children.length === 0) {
        addChatBubble("ai", welcome);
    } else {
        const aiBubble = $("chat-messages").querySelector(".ai-bubble p");
        if (aiBubble && aiBubble.textContent === "Ready.") {
            aiBubble.textContent = welcome;
        }
    }

    window.addEventListener("load", () => {
        const startWelcome = () => introduceAssistant();
        if (typeof speechSynthesis !== "undefined") {
            if (speechSynthesis.getVoices().length) {
                startWelcome();
            } else {
                speechSynthesis.onvoiceschanged = startWelcome;
                window.setTimeout(startWelcome, 1200);
            }
        } else {
            startWelcome();
        }
    });

    const hasWelcomed = sessionStorage.getItem("absolute-ai-welcomed");
    if (!hasWelcomed) {
        sessionStorage.setItem("absolute-ai-welcomed", "yes");
        window.setTimeout(() => {
            if (typeof speechSynthesis !== "undefined") {
                speakSentence(welcome);
            }
        }, 700);
    }
}

function updateClock() {
    if (!countrySelect) return;
    const [timeZone] = countrySelect.value.split("|");
    const now = new Date();

    $("current-time").textContent = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    }).format(now);

    $("current-date").textContent = new Intl.DateTimeFormat("en-US", {
        timeZone,
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(now);
}

if (countrySelect) {
    const savedCountry = localStorage.getItem("absolute-ai-country");
    if (savedCountry && [...countrySelect.options].some(option => option.value === savedCountry)) {
        countrySelect.value = savedCountry;
    }
    countrySelect.onchange = () => {
        localStorage.setItem("absolute-ai-country", countrySelect.value);
        updateClock();
    };
    updateClock();
    clearInterval(clockTimer);
    clockTimer = setInterval(updateClock, 1000);
}

userText.innerText = "Click Voice Command and speak.";
aiText.innerText = "Ready.";

async function call(path, options) {
    const res = await fetch(API + path, options);
    const text = await res.text();

    if (!res.ok) {
        throw new Error(`HTTP ${res.status} from ${res.url}: ${text}`);
    }

    let data;
    try {
        data = JSON.parse(text);
    } catch {
        throw new Error(`Invalid JSON response from ${res.url}: ${text}`);
    }

    if (data.detail) throw new Error(data.detail);
    return data;
}

function addChatBubble(role, text) {
    const messages = $("chat-messages");
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${role === "user" ? "user-bubble" : "ai-bubble"}`;
    bubble.innerHTML = `
        <span class="bubble-label">${role === "user" ? "You" : "ABSOLUTE-AI"}</span>
        <p></p>
    `;
    bubble.querySelector("p").textContent = text;
    messages.appendChild(bubble);
    messages.parentElement.scrollTop = messages.parentElement.scrollHeight;
    return bubble;
}

function addTypingBubble() {
    const messages = $("chat-messages");
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble ai-bubble typing-bubble";
    bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    messages.appendChild(bubble);
    messages.parentElement.scrollTop = messages.parentElement.scrollHeight;
    return bubble;
}

async function answer(audio) {
    busy = true;
    const orb = document.querySelector(".orb-wrapper");
    orb?.classList.remove("listening-state", "speaking-state");
    orb?.classList.add("thinking");
    try {
        userText.innerText = "Processing...";
        const language = languageSelect?.value || "en";
        const { text } = await call("/transcribe", {
            method: "POST",
            headers: { "X-Language": language },
            body: audio,
        });
        if (!text) throw new Error("I did not hear anything.");
        userText.innerText = text;
        addChatBubble("user", text);
        const typingBubble = addTypingBubble();

        speechSynthesis.cancel();
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: text,
                language,
                image: selectedImage,
                image_mime: selectedImageMime,
                ...currentLocationContext(),
            }),
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        let speechBuffer = "";
        let replyBubble = null;

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            const part = decoder.decode(value, { stream: true });
            reply += part;
            speechBuffer += part;
            if (!replyBubble) {
                typingBubble.remove();
                replyBubble = addChatBubble("ai", "");
            }
            replyBubble.querySelector("p").textContent = reply;
            $("chat-messages").parentElement.scrollTop = $("chat-messages").parentElement.scrollHeight;

            const sentence = speechBuffer.match(/^[\s\S]*[.!?](?=\s)/);
            if (sentence) {
                speakSentence(sentence[0].trim());
                speechBuffer = speechBuffer.slice(sentence[0].length);
            }
        }

        speechBuffer += decoder.decode();
        if (speechBuffer.trim()) speakSentence(speechBuffer.trim());
    } catch (e) {
        const existingTyping = document.querySelector(".typing-bubble");
        existingTyping?.remove();
        addChatBubble("ai", "Error: " + e.message);
    }
    busy = false;
    document.querySelector(".orb-wrapper")?.classList.remove("thinking", "listening-state", "speaking-state");
}

function speakSentence(text) {
    if (!text) return;
    const speech = new SpeechSynthesisUtterance(text);
    const languageNames = {
        en: "en-IN",
        ml: "ml-IN",
        hi: "hi-IN",
        ta: "ta-IN",
        te: "te-IN",
        kn: "kn-IN",
    };
    speech.lang = languageNames[languageSelect?.value || "en"] || "en-IN";
    const isMalayalam = speech.lang.toLowerCase().startsWith("ml");
    speech.pitch = isMalayalam ? 1.28 : 1.12;
    speech.rate = isMalayalam ? 0.92 : 1.02;
    speech.volume = 1;
    const orb = document.querySelector(".orb-wrapper");
    speech.onstart = () => {
        orb?.classList.remove("thinking", "listening-state");
        orb?.classList.add("speaking-state");
    };
    speech.onend = speech.onerror = () => {
        orb?.classList.remove("speaking-state", "thinking", "listening-state");
    };
    speechSynthesis.speak(speech);
}

async function toggleMic() {
    if (recorder?.state === "recording") return recorder.stop();
    if (busy) return;
    speechSynthesis.cancel();
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        document.querySelector(".orb-wrapper")?.classList.add("listening-state");
        $("orb-trigger").classList.add("listening");
        $("mic-toggle").classList.add("active");
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
            document.querySelector(".orb-wrapper")?.classList.remove("listening-state");
            $("orb-trigger").classList.remove("listening");
            $("mic-toggle").classList.remove("active");
            $("btn-text").innerText = "Voice Command";
            answer(new Blob(chunks, { type: recorder.mimeType }));
        };
        recorder.start();
        $("btn-text").innerText = "Stop";
        userText.innerText = "Listening...";
    } catch (e) {
        aiText.innerText = "Microphone error: " + e.message;
    }
}

$("mic-toggle").onclick = toggleMic;
$("orb-trigger").onclick = toggleMic;
async function sendTextMessage(message) {
    const text = message.trim();
    if (!text || busy) return;
    busy = true;
    speechSynthesis.cancel();
    addChatBubble("user", text);
    userText.innerText = text;
    const typingBubble = addTypingBubble();
    const language = languageSelect?.value || "en";
    const sendButton = $("text-send");
    sendButton.disabled = true;

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: text,
                language,
                image: selectedImage,
                image_mime: selectedImageMime,
                ...currentLocationContext(),
            }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${await response.text()}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        let speechBuffer = "";
        let replyBubble = null;
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            const part = decoder.decode(value, { stream: true });
            reply += part;
            speechBuffer += part;
            if (!replyBubble) {
                typingBubble.remove();
                replyBubble = addChatBubble("ai", "");
            }
            replyBubble.querySelector("p").textContent = reply;
            $("chat-messages").parentElement.scrollTop = $("chat-messages").parentElement.scrollHeight;
            const sentence = speechBuffer.match(/^[\s\S]*[.!?](?=\s)/);
            if (sentence) {
                speakSentence(sentence[0].trim());
                speechBuffer = speechBuffer.slice(sentence[0].length);
            }
        }
        speechBuffer += decoder.decode();
        if (speechBuffer.trim()) speakSentence(speechBuffer.trim());
    } catch (error) {
        typingBubble.remove();
        addChatBubble("ai", "Error: " + error.message);
    } finally {
        busy = false;
        sendButton.disabled = false;
    }
}

$("text-composer").onsubmit = (event) => {
    event.preventDefault();
    const input = $("text-input");
    const message = input.value;
    if (!message.trim()) return;
    input.value = "";
    sendTextMessage(message);
};
const briefButton = $("brief-btn");
if (briefButton) {
    briefButton.onclick = () => {
        sendTextMessage("Give me today's biggest news and today’s stock-market highlights in 3 short bullets.");
    };
}
$("image-btn").onclick = () => {
    $("upload-sheet").hidden = false;
};
$("upload-sheet-close").onclick = () => {
    $("upload-sheet").hidden = true;
};
$("gallery-option").onclick = () => {
    $("upload-sheet").hidden = true;
    $("image-input").click();
};
$("camera-option").onclick = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
        aiText.innerText = "Camera access is not supported on this device.";
        return;
    }
    try {
        $("upload-sheet").hidden = true;
        $("camera-modal").hidden = false;
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: "environment" } },
            audio: false,
        });
        $("camera-video").srcObject = cameraStream;
        await $("camera-video").play();
    } catch (error) {
        $("camera-modal").hidden = true;
        aiText.innerText = `Camera permission error: ${error.message}`;
    }
};

function stopCamera() {
    cameraStream?.getTracks().forEach(track => track.stop());
    cameraStream = null;
    $("camera-video").srcObject = null;
}

$("camera-close").onclick = () => {
    stopCamera();
    $("camera-modal").hidden = true;
};
$("camera-capture").onclick = () => {
    const video = $("camera-video");
    const canvas = $("camera-canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    selectedImage = canvas.toDataURL("image/jpeg", 0.82);
    selectedImageMime = "image/jpeg";
    $("selected-image").src = selectedImage;
    $("image-preview").hidden = false;
    addChatBubble("user", "Photo uploaded");
    stopCamera();
    $("camera-modal").hidden = true;
    describeSelectedImage();
};
$("image-input").onchange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
        aiText.innerText = "Please select a valid image file.";
        return;
    }
    if (file.size > 8 * 1024 * 1024) {
        aiText.innerText = "Please select an image smaller than 8 MB.";
        event.target.value = "";
        return;
    }

    selectedImageMime = file.type;
    selectedImage = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    $("selected-image").src = selectedImage;
    $("image-preview").hidden = false;
    userText.innerText = "Image uploaded";
    addChatBubble("user", "Image uploaded");
    describeSelectedImage();
};
$("remove-image").onclick = () => {
    selectedImage = null;
    selectedImageMime = "image/jpeg";
    $("image-input").value = "";
    $("image-preview").hidden = true;
};
async function describeSelectedImage() {
    if (!selectedImage || busy) return;
    busy = true;
    const typingBubble = addTypingBubble();
    const language = languageSelect?.value || "en";
    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: "Describe this image clearly and in detail. Mention the main subject, important objects, colors, text, and any obvious context.",
                language,
                image: selectedImage,
                image_mime: selectedImageMime,
                ...currentLocationContext(),
            }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${await response.text()}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        let speechBuffer = "";
        let replyBubble = null;
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            const part = decoder.decode(value, { stream: true });
            reply += part;
            speechBuffer += part;
            if (!replyBubble) {
                typingBubble.remove();
                replyBubble = addChatBubble("ai", "");
            }
            replyBubble.querySelector("p").textContent = reply;
            $("chat-messages").parentElement.scrollTop = $("chat-messages").parentElement.scrollHeight;
            const sentence = speechBuffer.match(/^[\s\S]*[.!?](?=\s)/);
            if (sentence) {
                speakSentence(sentence[0].trim());
                speechBuffer = speechBuffer.slice(sentence[0].length);
            }
        }
        speechBuffer += decoder.decode();
        if (speechBuffer.trim()) speakSentence(speechBuffer.trim());
    } catch (error) {
        document.querySelector(".typing-bubble")?.remove();
        addChatBubble("ai", "Error: " + error.message);
    } finally {
        busy = false;
    }
}

let giftClicks = 0;
const giftClicker = $("gift-clicker");
const giftLove = $("gift-love");
let clickAudioContext;

function playGiftClickSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    clickAudioContext ||= new AudioContext();
    const oscillator = clickAudioContext.createOscillator();
    const gain = clickAudioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(520, clickAudioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
        760,
        clickAudioContext.currentTime + 0.055
    );
    gain.gain.setValueAtTime(0.0001, clickAudioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.07,
        clickAudioContext.currentTime + 0.008
    );
    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        clickAudioContext.currentTime + 0.09
    );
    oscillator.connect(gain);
    gain.connect(clickAudioContext.destination);
    oscillator.start();
    oscillator.stop(clickAudioContext.currentTime + 0.1);
}

function moveGift() {
    if (!giftClicker) return;
    const margin = 20;
    const maxX = window.innerWidth - giftClicker.offsetWidth - margin;
    const maxY = window.innerHeight - giftClicker.offsetHeight - margin;
    const x = margin + Math.random() * Math.max(1, maxX - margin);
    const y = margin + Math.random() * Math.max(1, maxY - margin);
    giftClicker.style.left = `${x}px`;
    giftClicker.style.top = `${y}px`;
    giftClicker.style.bottom = "auto";
}

function burstLove() {
    const colors = ["#ff5d69", "#ffd36a", "#66b58b", "#fff"];
    for (let i = 0; i < 38; i++) {
        const heart = document.createElement("span");
        heart.textContent = i % 4 === 0 ? "♥" : "✦";
        heart.style.position = "fixed";
        heart.style.left = `${50 + (Math.random() - 0.5) * 18}%`;
        heart.style.top = `${55 + (Math.random() - 0.5) * 12}%`;
        heart.style.zIndex = "210";
        heart.style.color = colors[i % colors.length];
        heart.style.fontSize = `${12 + Math.random() * 18}px`;
        heart.style.pointerEvents = "none";
        heart.style.transition = "transform 1.25s ease-out, opacity 1.25s ease-out";
        document.body.appendChild(heart);
        requestAnimationFrame(() => {
            heart.style.transform = `translate(${(Math.random() - 0.5) * 420}px, ${-120 - Math.random() * 300}px) rotate(${Math.random() * 360}deg)`;
            heart.style.opacity = "0";
        });
        setTimeout(() => heart.remove(), 1300);
    }
}

if (giftClicker) {
    giftClicker.onclick = () => {
        playGiftClickSound();
        giftClicks += 1;
        giftClicker.animate(
            [
                { transform: "scale(1) rotate(0)" },
                { transform: "scale(1.18) rotate(-8deg)" },
                { transform: "scale(1) rotate(0)" }
            ],
            { duration: 220 }
        );
        if (giftClicks >= 6) {
            giftLove.hidden = false;
            burstLove();
            const loveSpeech = new SpeechSynthesisUtterance(
                "I love you."
            );
            loveSpeech.lang = languageSelect?.value === "ml"
                ? "ml-IN"
                : `${languageSelect?.value || "en"}-IN`;
            loveSpeech.pitch = 1.08;
            loveSpeech.rate = 0.88;
            loveSpeech.volume = 1;
            speechSynthesis.cancel();
            speechSynthesis.speak(loveSpeech);
            giftClicks = 0;
            giftClicker.style.left = "18px";
            giftClicker.style.top = "auto";
            giftClicker.style.bottom = "18px";
        } else {
            moveGift();
        }
    };
}

$("gift-love-close").onclick = () => {
    giftLove.hidden = true;
};

$("clear-btn").onclick = async () => {
    speechSynthesis.cancel();
    try {
        await call("/history", { method: "DELETE" });
        selectedImage = null;
        selectedImageMime = "image/jpeg";
        $("image-input").value = "";
        $("image-preview").hidden = true;
        $("chat-messages").innerHTML = "";
        addChatBubble("ai", "Session reset.");
        userText.innerText = "Click Voice Command and speak.";
        aiText.innerText = "Session reset.";
    } catch (e) {
        aiText.innerText = "Error: " + e.message;
    }
};
