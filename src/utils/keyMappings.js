// PC keyboard key → note mapping
// Row 1 (Z row) → Octave 3
// Row 2 (A row) → Octave 4
// Row 3 (Q row) → Octave 5

export const KEY_NOTE_MAP = {
  // Octave 3 white keys
  'z': 'C3', 'x': 'D3', 'c': 'E3', 'v': 'F3',
  'b': 'G3', 'n': 'A3', 'm': 'B3',
  // Octave 3 black keys
  's': 'C#3', 'd': 'D#3', 'g': 'F#3', 'h': 'G#3', 'j': 'A#3',

  // Octave 4 white keys
  'q': 'C4', 'w': 'D4', 'e': 'E4', 'r': 'F4',
  't': 'G4', 'y': 'A4', 'u': 'B4',
  // Octave 4 black keys
  '2': 'C#4', '3': 'D#4', '5': 'F#4', '6': 'G#4', '7': 'A#4',

  // Octave 5 white keys
  'i': 'C5', 'o': 'D5', 'p': 'E5',
  '[': 'F5', ']': 'G5',
  // Octave 5 black keys
  '9': 'C#5', '0': 'D#5',
};

export const NOTE_KEY_MAP = Object.fromEntries(
  Object.entries(KEY_NOTE_MAP).map(([k, v]) => [v, k])
);
