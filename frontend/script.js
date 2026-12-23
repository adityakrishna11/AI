if (["127.0.0.1", "localhost"].includes(location.hostname) && location.port !== "8001") {
    location.replace("http://127.0.0.1:8001/");
}

const API = "/api";
const $ = (id) => document.getElementById(id);
const userText = $("user-input-text");
const aiText = $("ai-response-text");
let recorder;
let busy = false;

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

        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        let pending = "";

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            const part = decoder.decode(value, { stream: true });
            reply += part;
            pending += part;
            aiText.innerText = reply;

            const match = pending.match(/[\s\S]*?[.!?](?:\s|$)/);
            if (match) {
                const spoken = match[0].trim();
                if (spoken) {
                    const utterance = new SpeechSynthesisUtterance(spoken);
                    utterance.pitch = 1.6;
                    utterance.rate = 1.1;
                    speechSynthesis.speak(utterance);
                }
                pending = pending.slice(match[0].length);
            }
        }

        pending += decoder.decode();
        if (pending.trim()) {
            const utterance = new SpeechSynthesisUtterance(pending.trim());
            utterance.pitch = 1.6;
            utterance.rate = 1.1;
            speechSynthesis.speak(utterance);
        }
    } catch (e) {
        aiText.innerText = "Error: " + e.message;
    }
    busy = false;
}

async function toggleMic() {
    if (recorder?.state === "recording") return recorder.stop();
    if (busy) return;
    speechSynthesis.cancel();
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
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
