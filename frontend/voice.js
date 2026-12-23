(() => {
  const synth = window.speechSynthesis;
  const originalSpeak = synth.speak.bind(synth);
  synth.getVoices();

  synth.speak = (utterance) => {
    const voices = synth.getVoices();
    const preferred = ["Ana", "Aria", "Jenny", "Zira", "Google UK English Female", "Samantha"];
    const langPrefix = (utterance.lang || "en-IN").slice(0, 2);
    const languageVoice = voices.find(v => v.lang.toLowerCase().startsWith(langPrefix));
    const voice = languageVoice || preferred
      .map(name => voices.find(v => v.lang.startsWith("en") && v.name.includes(name)))
      .find(Boolean);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.pitch = 1.6;
    utterance.rate = 1.05;
    originalSpeak(utterance);
  };
})();
