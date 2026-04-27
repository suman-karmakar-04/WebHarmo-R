import { useEffect, useCallback } from 'react';
import { KEY_NOTE_MAP } from '../utils/keyMappings';

export function useKeyboard({ startNote, stopNote, activeNotes, setActiveNotes }) {
  const handleKeyDown = useCallback((e) => {
    if (e.repeat) return;
    const note = KEY_NOTE_MAP[e.key.toLowerCase()];
    if (!note) return;
    if (activeNotes.has(note)) return;
    setActiveNotes(prev => new Set([...prev, note]));
    startNote(note);
  }, [startNote, activeNotes, setActiveNotes]);

  const handleKeyUp = useCallback((e) => {
    const note = KEY_NOTE_MAP[e.key.toLowerCase()];
    if (!note) return;
    setActiveNotes(prev => {
      const next = new Set(prev);
      next.delete(note);
      return next;
    });
    stopNote(note);
  }, [stopNote, setActiveNotes]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
}
