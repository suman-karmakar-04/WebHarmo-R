import { useRef, useCallback } from 'react';
import { NOTE_FREQUENCIES } from '../utils/noteFrequencies';

// Synthesize an impulse response for reverb
function createImpulseResponse(audioCtx, duration = 2, decay = 2) {
  const sampleRate = audioCtx.sampleRate;
  const length = sampleRate * duration;
  const impulse = audioCtx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const channel = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

export function useAudioEngine() {
  const audioCtxRef = useRef(null);
  const activeNodesRef = useRef({});   // { note: { osc, gainNode } }
  const masterGainRef = useRef(null);
  const convolverRef = useRef(null);
  const reverbGainRef = useRef(null);
  const dryGainRef = useRef(null);

  // Lazy-init AudioContext on first use (browser requires user gesture)
  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;

      // Master gain
      const master = ctx.createGain();
      master.gain.value = 0.8;
      masterGainRef.current = master;

      // Dry path
      const dry = ctx.createGain();
      dry.gain.value = 0.7;
      dryGainRef.current = dry;
      dry.connect(master);

      // Reverb (convolver)
      const convolver = ctx.createConvolver();
      convolver.buffer = createImpulseResponse(ctx);
      convolverRef.current = convolver;

      const reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.3;
      reverbGainRef.current = reverbGain;

      convolver.connect(reverbGain);
      reverbGain.connect(master);

      master.connect(ctx.destination);
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Start playing a note
  const startNote = useCallback((note) => {
    if (activeNodesRef.current[note]) return; // already playing
    const ctx = getCtx();
    const freq = NOTE_FREQUENCIES[note];
    if (!freq) return;

    // --- Oscillator stack for warm reed-organ tone ---
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0, ctx.currentTime);

    // Fundamental + harmonics
    const harmonics = [
      { type: 'sawtooth', detune: 0,   gainVal: 0.55 },
      { type: 'sawtooth', detune: 7,   gainVal: 0.15 },
      { type: 'square',   detune: -5,  gainVal: 0.12 },
      { type: 'triangle', detune: 12,  gainVal: 0.10 },
    ];

    const oscs = harmonics.map(({ type, detune, gainVal }) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = detune;

      const hGain = ctx.createGain();
      hGain.gain.value = gainVal;
      osc.connect(hGain);
      hGain.connect(oscGain);
      osc.start();
      return osc;
    });

    // Low-pass filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.8;
    oscGain.connect(filter);

    // Route to dry + reverb
    filter.connect(dryGainRef.current);
    filter.connect(convolverRef.current);

    // Attack
    const attackTime = 0.04;
    oscGain.gain.setValueAtTime(0, ctx.currentTime);
    oscGain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + attackTime);

    activeNodesRef.current[note] = { oscs, oscGain, filter };
  }, [getCtx]);

  // Stop playing a note
  const stopNote = useCallback((note) => {
    const nodes = activeNodesRef.current[note];
    if (!nodes) return;
    const ctx = audioCtxRef.current;
    const { oscs, oscGain } = nodes;
    const releaseTime = 0.25;
    oscGain.gain.cancelScheduledValues(ctx.currentTime);
    oscGain.gain.setValueAtTime(oscGain.gain.value, ctx.currentTime);
    oscGain.gain.linearRampToValueAtTime(0, ctx.currentTime + releaseTime);
    setTimeout(() => {
      oscs.forEach(o => { try { o.stop(); } catch (_) {} });
    }, releaseTime * 1000 + 50);
    delete activeNodesRef.current[note];
  }, []);

  // Set master volume (0-1)
  const setVolume = useCallback((vol) => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.linearRampToValueAtTime(
        vol, (audioCtxRef.current?.currentTime ?? 0) + 0.05
      );
    }
  }, []);

  // Toggle reverb wet/dry
  const setReverb = useCallback((enabled) => {
    if (reverbGainRef.current && dryGainRef.current) {
      const t = audioCtxRef.current?.currentTime ?? 0;
      reverbGainRef.current.gain.linearRampToValueAtTime(enabled ? 0.3 : 0, t + 0.1);
      dryGainRef.current.gain.linearRampToValueAtTime(enabled ? 0.7 : 1.0, t + 0.1);
    }
  }, []);

  const stopAllNotes = useCallback(() => {
    Object.keys(activeNodesRef.current).forEach(stopNote);
  }, [stopNote]);

  const isNotePlaying = useCallback((note) => {
    return !!activeNodesRef.current[note];
  }, []);

  return { startNote, stopNote, setVolume, setReverb, stopAllNotes, isNotePlaying };
}
