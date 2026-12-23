(() => {
  const synth = window.speechSynthesis;
  const originalSpeak = synth.speak.bind(synth);
  synth.getVoices();

  synth.speak = (utterance) => {
    const voices = synth.getVoices();
    const lang = (utterance.lang || "en-IN").toLowerCase();
    const langPrefix = lang.slice(0, 2);
    const preferredByLanguage = {
      ml: ["Microsoft Midhun", "Google Malayalam", "Malayalam", "Midhun"],
      hi: ["Microsoft Swara", "Google हिन्दी", "Hindi", "Swara"],
      ta: ["Microsoft Tamil", "Google Tamil", "Tamil"],
      te: ["Microsoft Telugu", "Google Telugu", "Telugu"],
      kn: ["Microsoft Kannada", "Google Kannada", "Kannada"],
      en: ["Microsoft Aria", "Microsoft Jenny", "Google UK English Female", "Samantha", "Zira"]
    };
    const names = preferredByLanguage[langPrefix] || preferredByLanguage.en;
    const voice = names
      .map(name => voices.find(v =>
        v.lang.toLowerCase().startsWith(langPrefix) &&
        v.name.toLowerCase().includes(name.toLowerCase())
      ))
      .find(Boolean)
      || voices.find(v => v.lang.toLowerCase().startsWith(langPrefix))
      || voices.find(v => v.lang.toLowerCase().startsWith("en"));

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    if (langPrefix === "ml") {
      utterance.pitch = 1.28;
      utterance.rate = 0.92;
    } else if (langPrefix === "en") {
      utterance.pitch = 1.12;
      utterance.rate = 1.02;
    } else {
      utterance.pitch = 1.18;
      utterance.rate = 0.96;
    }
    utterance.volume = 1;
    originalSpeak(utterance);
  };
})();
