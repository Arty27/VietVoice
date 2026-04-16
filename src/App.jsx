import { useState, useEffect, useRef } from "react";
import { categories } from "./data/words";
import "./App.css";

function speak(text) {
  window.speechSynthesis.cancel();
  const voices = window.speechSynthesis.getVoices();
  const viVoice = voices.find((v) => v.lang.startsWith("vi"));
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "vi-VN";
  if (viVoice) utterance.voice = viVoice;
  utterance.rate = 1;
  window.speechSynthesis.speak(utterance);
}

function WordCard({ word, onClick, isActive }) {
  return (
    <button
      className={`word-card ${isActive ? "active" : ""}`}
      onClick={() => onClick(word)}
    >
      <span className="english">{word.english}</span>
      <span className="vietnamese">{word.vietnamese}</span>
      <span className="romanized">{word.romanized}</span>
      <span className="speaker-icon">{isActive ? "🔊" : "🔈"}</span>
    </button>
  );
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState(categories[0].id);
  const [activeWord, setActiveWord] = useState(null);
  const [flash, setFlash] = useState(false);

  // Load voices (Chrome lazy-loads them)
  useEffect(() => {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () =>
      window.speechSynthesis.getVoices();
  }, []);

  const handleWordClick = (word) => {
    setActiveWord(word);
    setFlash(true);
    speak(word.vietnamese);
    setTimeout(() => setFlash(false), 600);
  };

  const currentCategory = categories.find((c) => c.id === activeCategory);

  return (
    <div className="app">
      <header className="header">
        <h1>VietVoice</h1>
        <p className="subtitle">Tap a word to hear it in Vietnamese</p>
      </header>

      <nav className="category-nav">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`cat-btn ${activeCategory === cat.id ? "active" : ""}`}
            onClick={() => {
              setActiveCategory(cat.id);
              setActiveWord(null);
            }}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </nav>

      {activeWord && (
        <div className={`pronunciation-banner ${flash ? "flash" : ""}`}>
          <span className="banner-viet">{activeWord.vietnamese}</span>
          <span className="banner-roman">/{activeWord.romanized}/</span>
          <button
            className="replay-btn"
            onClick={() => speak(activeWord.vietnamese)}
          >
            Replay ↺
          </button>
        </div>
      )}

      <main className="word-grid">
        {currentCategory.words.map((word) => (
          <WordCard
            key={word.english}
            word={word}
            onClick={handleWordClick}
            isActive={activeWord?.english === word.english}
          />
        ))}
      </main>
    </div>
  );
}
