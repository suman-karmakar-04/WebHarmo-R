import React, { useState, useCallback } from 'react';
import { useAudioEngine } from './hooks/useAudioEngine';
import { useKeyboard } from './hooks/useKeyboard';
import Harmonium from './components/Harmonium';
import './styles/index.css';

export default function App() {
  const [activeNotes, setActiveNotes] = useState(new Set());
  const [volume, setVolume] = useState(0.8);
  const [reverbEnabled, setReverbEnabled] = useState(true);

  const { startNote, stopNote, setVolume: setEngineVolume, setReverb } = useAudioEngine();

  const handleNoteOn = useCallback((note) => {
    setActiveNotes(prev => new Set([...prev, note]));
    startNote(note);
  }, [startNote]);

  const handleNoteOff = useCallback((note) => {
    setActiveNotes(prev => {
      const next = new Set(prev);
      next.delete(note);
      return next;
    });
    stopNote(note);
  }, [stopNote]);

  const handleVolumeChange = useCallback((val) => {
    setVolume(val);
    setEngineVolume(val);
  }, [setEngineVolume]);

  const handleReverbToggle = useCallback((enabled) => {
    setReverbEnabled(enabled);
    setReverb(enabled);
  }, [setReverb]);

  useKeyboard({ startNote, stopNote, activeNotes, setActiveNotes });

  return (
    <Harmonium
      activeNotes={activeNotes}
      onNoteOn={handleNoteOn}
      onNoteOff={handleNoteOff}
      volume={volume}
      onVolumeChange={handleVolumeChange}
      reverbEnabled={reverbEnabled}
      onReverbToggle={handleReverbToggle}
    />
  );
}
