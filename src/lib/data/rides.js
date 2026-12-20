export const durations = [24000, 12000, 9800, 8800, 18000];
export const names = ['Parkzeit', 'Riesenrad', 'Achterbahn', 'Karussell', 'Nachtshow'];
export const text = [
  [
    'Web Animations API',
    'Opening Night.',
    'Bring die drei Attraktionen in Bewegung und starte die Nachtshow.',
    'Park erkunden',
    'Zieh den Park, um ihn zu drehen.'
  ],
  [
    '01 / 03',
    'Riesenrad',
    'Dreh das Rad vor und zurück. Lass los und sieh zu, wie es deine Bewegung wiederholt.',
    'Zur Achterbahn',
    'Zieh am Rad, um eine neue Bewegung aufzunehmen.'
  ],
  [
    '02 / 03',
    'Achterbahn',
    'Tippe auf die Schienen. Im markierten Abschnitt bremst der Zug oder er gibt Gas.',
    'Zum Karussell',
    'Tippen setzt die Zone. Ziehen versetzt den Zug.'
  ],
  [
    '03 / 03',
    'Karussell',
    'Tippe viermal im Takt. Verschiebe den Einsatz der Pferde, bis eine Welle entsteht.',
    'Zur Nachtshow',
    'Zieh ein Pferd nach oben, damit es höher springt.'
  ],
  [
    'Finale',
    'Nachtshow',
    'Deine Fahrten, eine Show. Tippe in den Himmel, um eigene Raketen zu zünden.',
    'Zum Parkplan',
    'Spule zurück und sieh dir deine Raketen noch einmal an.'
  ]
];

export const navigation = ['Parkplan', ...names.slice(1)];
export const endLabels = ['24 s', '360°', '100%', '360°', '18 s'];
export const patterns = { wave: 'Welle', together: 'Zusammen', alternate: 'Wechsel' };
export const profiles = {
  gravity: 'Schwerkraft',
  steady: 'Gleichmäßig',
  ease: 'Sanfter Start und Stopp'
};
export const palette = ['#ffbf58', '#ff7160', '#66f2c7', '#fff1b7', '#83befb', '#f896cc'];
export const zoneWidth = 0.062;
