import React, { useMemo } from 'react';
import Keyboard from './Keyboard';
import Bellows from './Bellows';
import ControlPanel from './ControlPanel';
import '../styles/Harmonium.css';

// Generate dot grille
function Grille() {
  const dots = useMemo(() => Array.from({ length: 80 }, (_, i) => i), []);
  return (
    <div className="harmonium-grille" aria-hidden="true">
      {dots.map(i => <div key={i} className="harmonium-grille-dot" />)}
    </div>
  );
}

export default function Harmonium({
  activeNotes, onNoteOn, onNoteOff,
  volume, onVolumeChange,
  reverbEnabled, onReverbToggle,
}) {
  const isPlaying = activeNotes.size > 0;

  return (
    <main className="harmonium-page">
      {/* Page header */}
      <header className="harmonium-header">
        <h1>🎵 WebHarmonium</h1>
        <p>Virtual Indian Harmonium · Web Audio API</p>
      </header>

      {/* Instrument body */}
      <article className="harmonium-body" role="region" aria-label="Harmonium instrument">
        <div className="harmonium-inner">

          {/* Brand plate */}
          <div className="harmonium-brand">
            <div className="harmonium-brand-plate">
              <div className="harmonium-brand-inner">
                <span>WebHarmonium</span>
              </div>
            </div>
          </div>

          {/* Decorative grille */}
          <Grille />

          {/* Bellows */}
          <Bellows isPlaying={isPlaying} />
          <div className={`bellows-status ${isPlaying ? 'playing' : ''}`}>
            {isPlaying ? '♫ Bellows Pumping' : 'Bellows Idle'}
          </div>

          {/* Controls */}
          <ControlPanel
            volume={volume}
            onVolumeChange={onVolumeChange}
            reverbEnabled={reverbEnabled}
            onReverbToggle={onReverbToggle}
            activeNotes={activeNotes}
          />

          {/* Keyboard */}
          <Keyboard
            activeNotes={activeNotes}
            onNoteOn={onNoteOn}
            onNoteOff={onNoteOff}
          />

          {/* Keyboard shortcut hint */}
          <div className="keyboard-hint">
            <kbd>Z</kbd>–<kbd>M</kbd> · <kbd>Q</kbd>–<kbd>U</kbd> · <kbd>I</kbd>–<kbd>]</kbd> to play &nbsp;|&nbsp; Black keys: <kbd>S</kbd><kbd>D</kbd><kbd>G</kbd><kbd>H</kbd><kbd>J</kbd>
          </div>

        </div>
      </article>

      {/* Footer */}
      <footer style={{
        fontSize: '0.72rem',
        color: 'rgba(160,128,96,0.5)',
        textAlign: 'center',
        letterSpacing: '0.06em',
      }}>
        Built with React + Web Audio API &nbsp;·&nbsp; Click keys or use keyboard shortcuts
      </footer>
    </main>
  );
}
