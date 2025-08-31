import { useState } from "react";

export default function useSpeech() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  let recognition;

  if ("webkitSpeechRecognition" in window) {
    const SpeechRecognition = window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript.toLowerCase();
      setTranscript(text);
      setListening(false);
    };

    recognition.onerror = (err) => {
      console.error("Speech error:", err);
      setListening(false);
    };
  }

  const startListening = () => {
    if (recognition) {
      setTranscript("");
      setListening(true);
      recognition.start();
    } else {
      alert("Speech recognition not supported in this browser.");
    }
  };

  return { listening, transcript, startListening };
}
