import React, { useState, useRef, useCallback } from 'react';
import '../styles/ControlPanel.css';

// Volume knob: drag to change
function VolumeKnob({ value, onChange }) {
  const dragRef = useRef(null);
  const startYRef = useRef(0);
  const startValRef = useRef(value);

  const handlePointerDown = useCallback((e) => {
    e.preventDefault();
    startYRef.current = e.clientY;
    startValRef.current = value;
    dragRef.current = true;

    const onMove = (ev) => {
      if (!dragRef.current) return;
      const dy = startYRef.current - ev.clientY; // up = increase
      const newVal = Math.min(1, Math.max(0, startValRef.current + dy / 120));
      onChange(Math.round(newVal * 10) / 10);
    };
    const onUp = () => {
      dragRef.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, [value, onChange]);

  // Visual: 0 → -135deg, 1 → +135deg (270° sweep)
  const deg = -135 + value * 270;
  const conic = -135 + value * 270;
  const conicDeg = Math.max(0, conic + 135); // 0-270

  return (
    <div className="ctrl-group">
      <span className="ctrl-label">Volume</span>
      <div className="knob-wrapper" aria-label="Volume knob">
        <div
          className="knob-track"
          style={{ '--knob-deg': `${conicDeg}deg` }}
        />
        <div
          className="knob-face"
          onPointerDown={handlePointerDown}
          style={{ cursor: 'grab' }}
          title={`Volume: ${Math.round(value * 100)}%`}
        >
          <div
            className="knob-dot"
            style={{ transform: `translateX(-50%) rotate(${deg}deg) translateY(-8px) rotate(${-deg}deg)` }}
          />
        </div>
      </div>
      <span className="knob-value">{Math.round(value * 100)}%</span>
    </div>
  );
}

// Reverb toggle
function ReverbToggle({ enabled, onToggle }) {
  return (
    <div className="ctrl-group">
      <span className="ctrl-label">Reverb</span>
      <label className="toggle-switch" aria-label="Toggle reverb">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          id="reverb-toggle"
        />
        <span className="toggle-slider" />
      </label>
      <span className="knob-value" style={{ color: enabled ? 'var(--brass-gold)' : 'var(--text-muted)' }}>
        {enabled ? 'ON' : 'OFF'}
      </span>
    </div>
  );
}

export default function ControlPanel({
  volume, onVolumeChange,
  reverbEnabled, onReverbToggle,
  activeNotes,
}) {
  return (
    <div className="control-panel" role="group" aria-label="Instrument controls">
      <VolumeKnob value={volume} onChange={onVolumeChange} />
      <ReverbToggle enabled={reverbEnabled} onToggle={onReverbToggle} />

      {/* Active notes display */}
      <div className="ctrl-group" style={{ flex: 1, minWidth: 180 }}>
        <span className="ctrl-label">Playing</span>
        <div className="active-notes-display" aria-live="polite" aria-label="Currently playing notes">
          {activeNotes.size === 0 ? (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>—</span>
          ) : (
            [...activeNotes].map(note => (
              <span key={note} className="active-note-chip">{note}</span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
