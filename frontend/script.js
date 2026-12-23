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

const carryThemeButton = $("carry-theme-btn");
const savedTheme = localStorage.getItem("absolute-ai-theme");
if (savedTheme === "carry") {
    document.body.classList.add("carry-stories-theme");
}
if (carryThemeButton) {
    carryThemeButton.setAttribute("aria-pressed", String(document.body.classList.contains("carry-stories-theme")));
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

async function answer(audio) {
    busy = true;
    try {
        userText.innerText = "Processing...";
        const { text } = await call("/transcribe", { method: "POST", body: audio });
        if (!text) throw new Error("I did not hear anything.");
        userText.innerText = text;
        aiText.innerText = "Thinking...";

        speechSynthesis.cancel();
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text }),
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        let speechBuffer = "";

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            const part = decoder.decode(value, { stream: true });
            reply += part;
            speechBuffer += part;
            aiText.innerText = reply;

            const sentence = speechBuffer.match(/^[\s\S]*[.!?](?=\s)/);
            if (sentence) {
                speakSentence(sentence[0].trim());
                speechBuffer = speechBuffer.slice(sentence[0].length);
            }
        }

        speechBuffer += decoder.decode();
        if (speechBuffer.trim()) speakSentence(speechBuffer.trim());
    } catch (e) {
        aiText.innerText = "Error: " + e.message;
    }
    busy = false;
}

function speakSentence(text) {
    if (!text) return;
    const speech = new SpeechSynthesisUtterance(text);
    speech.pitch = 1.6;
    speech.rate = 1.05;
    speechSynthesis.speak(speech);
}

async function toggleMic() {
    if (recorder?.state === "recording") return recorder.stop();
    if (busy) return;
    speechSynthesis.cancel();
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        $("orb-trigger").classList.add("listening");
        $("mic-toggle").classList.add("active");
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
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
if (carryThemeButton) {
    carryThemeButton.onclick = () => {
        const enabled = document.body.classList.toggle("carry-stories-theme");
        carryThemeButton.setAttribute("aria-pressed", String(enabled));
        localStorage.setItem("absolute-ai-theme", enabled ? "carry" : "christmas");
        aiText.innerText = enabled ? "Carry Stories theme enabled." : "Christmas theme enabled.";
    };
}
$("story-btn").onclick = async () => {
    if (busy) return;
    busy = true;
    speechSynthesis.cancel();
    userText.innerText = "Christmas story";
    aiText.innerText = "Starting a festive story...";

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: "Tell me a short magical Christmas story in 2 or 3 warm, simple sentences."
            })
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${await response.text()}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        let speechBuffer = "";

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            const part = decoder.decode(value, { stream: true });
            reply += part;
            speechBuffer += part;
            aiText.innerText = reply;

            const sentence = speechBuffer.match(/^[\s\S]*[.!?](?=\s)/);
            if (sentence) {
                speakSentence(sentence[0].trim());
                speechBuffer = speechBuffer.slice(sentence[0].length);
            }
        }

        speechBuffer += decoder.decode();
        if (speechBuffer.trim()) speakSentence(speechBuffer.trim());
    } catch (error) {
        aiText.innerText = "Error: " + error.message;
    } finally {
        busy = false;
    }
};
$("clear-btn").onclick = async () => {
    speechSynthesis.cancel();
    try {
        await call("/history", { method: "DELETE" });
        userText.innerText = "Click Voice Command and speak.";
        aiText.innerText = "Session reset.";
    } catch (e) {
        aiText.innerText = "Error: " + e.message;
    }
};
