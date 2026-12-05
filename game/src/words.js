// The WORDWYRM word bank: short, vivid words a player is glad to spell,
// each with the theme the game shows as its clue. Words run 4 to 8 letters
// and use plain A-Z only, so every round can be finished letter by letter.

export const WORD_BANK = [
  // Animals
  { word: 'DRAGON', theme: 'Animals & Beasts' },
  { word: 'OTTER', theme: 'Animals & Beasts' },
  { word: 'FALCON', theme: 'Animals & Beasts' },
  { word: 'BADGER', theme: 'Animals & Beasts' },
  { word: 'COBRA', theme: 'Animals & Beasts' },
  { word: 'MARMOT', theme: 'Animals & Beasts' },
  // Space
  { word: 'ORBIT', theme: 'Space' },
  { word: 'ROCKET', theme: 'Space' },
  { word: 'COMET', theme: 'Space' },
  { word: 'PLANET', theme: 'Space' },
  { word: 'NEBULA', theme: 'Space' },
  { word: 'METEOR', theme: 'Space' },
  // The sea
  { word: 'CASTLE', theme: 'Places' },
  { word: 'HARBOR', theme: 'Places' },
  { word: 'LAGOON', theme: 'The Sea' },
  { word: 'CORAL', theme: 'The Sea' },
  { word: 'ANCHOR', theme: 'The Sea' },
  { word: 'VOYAGE', theme: 'The Sea' },
  // Kitchen
  { word: 'WAFFLE', theme: 'Kitchen' },
  { word: 'PEPPER', theme: 'Kitchen' },
  { word: 'MUFFIN', theme: 'Kitchen' },
  { word: 'GARLIC', theme: 'Kitchen' },
  { word: 'TOFFEE', theme: 'Kitchen' },
  { word: 'BRUNCH', theme: 'Kitchen' },
  // Garden
  { word: 'ORCHID', theme: 'Garden' },
  { word: 'WILLOW', theme: 'Garden' },
  { word: 'PETAL', theme: 'Garden' },
  { word: 'MEADOW', theme: 'Garden' },
  { word: 'BRAMBLE', theme: 'Garden' },
  { word: 'CLOVER', theme: 'Garden' },
  // Weather
  { word: 'MONSOON', theme: 'Weather' },
  { word: 'BREEZE', theme: 'Weather' },
  { word: 'THUNDER', theme: 'Weather' },
  { word: 'DRIZZLE', theme: 'Weather' },
  { word: 'CYCLONE', theme: 'Weather' },
  { word: 'RAINBOW', theme: 'Weather' },
  // Music
  { word: 'BANJO', theme: 'Music' },
  { word: 'TEMPO', theme: 'Music' },
  { word: 'VIOLIN', theme: 'Music' },
  { word: 'CHORUS', theme: 'Music' },
  { word: 'BALLAD', theme: 'Music' },
  { word: 'RHYTHM', theme: 'Music' },
  // On the road
  { word: 'WANDER', theme: 'Travel' },
  { word: 'ATLAS', theme: 'Travel' },
  { word: 'CAMPER', theme: 'Travel' },
  { word: 'TICKET', theme: 'Travel' },
  { word: 'BORDER', theme: 'Travel' },
  { word: 'VOYAGER', theme: 'Travel' },
];

// Letters that make tempting decoys: common, and never the one needed.
export const DECOY_LETTERS = 'ETAOINSHRDLUCMFWYPVBGKQJXZ'.split('');
