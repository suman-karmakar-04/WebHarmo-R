import React, { useCallback } from 'react';
import { NOTE_KEY_MAP } from '../utils/keyMappings';
import '../styles/Keyboard.css';

// Black key horizontal offsets within one octave of white keys
// Each white key is 48px wide (46px + 2px margin)
// Black key positions relative to the start of an octave
const WHITE_KEY_WIDTH = 48;
const BLACK_KEY_OFFSETS = {
  'C#': 1, 'D#': 2, 'F#': 4, 'G#': 5, 'A#': 6
};

// Notes in one octave
const WHITE_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_NAMES = ['C#', 'D#', 'F#', 'G#', 'A#'];

// Precise black key pixel offsets per white octave
const BLACK_PX_MAP = {
  'C#': 31,
  'D#': 79,
  'F#': 174,
  'G#': 222,
  'A#': 270,
};

export default function Keyboard({ activeNotes, onNoteOn, onNoteOff }) {
  const octaves = [3, 4, 5];

  const handlePointerDown = useCallback((e, note) => {
    e.preventDefault();
    onNoteOn(note);
    const handleUp = () => {
      onNoteOff(note);
      window.removeEventListener('pointerup', handleUp);
    };
    window.addEventListener('pointerup', handleUp);
  }, [onNoteOn, onNoteOff]);

  const handlePointerEnter = useCallback((e, note) => {
    if (e.buttons > 0) {
      onNoteOn(note);
    }
  }, [onNoteOn]);

  const handlePointerLeave = useCallback((e, note) => {
    if (e.buttons > 0) {
      onNoteOff(note);
    }
  }, [onNoteOff]);

  return (
    <div className="keyboard-section">
      <div className="keyboard-scroll-wrapper">
        <div className="keyboard-container" role="region" aria-label="Harmonium keyboard">
          {octaves.map((oct) => {
            const octaveOffsetPx = (oct - 3) * WHITE_KEY_WIDTH * 7;

            return (
              <div className="white-keys-group" key={oct}>
                {/* White keys */}
                {WHITE_NAMES.map((name) => {
                  const note = `${name}${oct}`;
                  const isActive = activeNotes.has(note);
                  const shortcut = NOTE_KEY_MAP[note];
                  return (
                    <div
                      key={note}
                      id={`key-${note}`}
                      className={`key-white ${isActive ? 'active' : ''}`}
                      onPointerDown={(e) => handlePointerDown(e, note)}
                      onPointerEnter={(e) => handlePointerEnter(e, note)}
                      onPointerLeave={(e) => handlePointerLeave(e, note)}
                      aria-label={`${note} key`}
                      aria-pressed={isActive}
                      role="button"
                      tabIndex={-1}
                    >
                      {isActive && (
                        <span className="key-note-name" aria-hidden="true">{note}</span>
                      )}
                      {shortcut && (
                        <span className="key-label" aria-hidden="true">{shortcut.toUpperCase()}</span>
                      )}
                    </div>
                  );
                })}

                {/* Black keys overlaid */}
                <div className="black-keys-layer" style={{ position: 'absolute', top: 8, left: 0, pointerEvents: 'none', width: '100%' }}>
                  {BLACK_NAMES.map((name) => {
                    const note = `${name}${oct}`;
                    const isActive = activeNotes.has(note);
                    const shortcut = NOTE_KEY_MAP[note];
                    const leftPx = BLACK_PX_MAP[name];

                    return (
                      <div
                        key={note}
                        id={`key-${note.replace('#', 's')}`}
                        className={`key-black ${isActive ? 'active' : ''}`}
                        style={{
                          left: leftPx,
                          pointerEvents: 'all',
                          position: 'absolute',
                        }}
                        onPointerDown={(e) => handlePointerDown(e, note)}
                        onPointerEnter={(e) => handlePointerEnter(e, note)}
                        onPointerLeave={(e) => handlePointerLeave(e, note)}
                        aria-label={`${note} key`}
                        aria-pressed={isActive}
                        role="button"
                        tabIndex={-1}
                      >
                        {isActive && (
                          <span className="key-note-name" aria-hidden="true">{note}</span>
                        )}
                        {shortcut && (
                          <span className="key-label" aria-hidden="true">{shortcut}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
