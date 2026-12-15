// Level catalogue. Panel space is 608x512; every difference is data-driven:
// the scene painters in scenes.js ask changed(id) and draw the altered element.
// kind: 'gone' (element vanishes) | 'color' | 'moved' | 'added' | 'shape'

export const PANEL_W = 608;
export const PANEL_H = 512;

const d = (id, x, y, r, kind, label) => ({ id, x, y, r, kind, label });

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor at Dusk', place: 'Level 1 · the quay',
    blurb: 'Sails, gulls and one very smug lighthouse.',
    diffs: [
      d('sun', 452, 96, 46, 'color', 'the sun turns pale'),
      d('gull', 204, 138, 36, 'gone', 'a gull flies off'),
      d('sail', 210, 300, 44, 'color', 'the big sail changes stripe'),
      d('flag', 210, 196, 30, 'color', 'the mast flag changes colour'),
      d('lamp', 548, 150, 36, 'shape', 'the lighthouse lamp goes dark'),
      d('window', 84, 252, 32, 'color', 'a harbour window lights up'),
      d('buoy', 486, 408, 34, 'color', 'the buoy is repainted'),
      d('barrel', 96, 438, 36, 'added', 'an extra barrel appears'),
    ],
  },
  {
    id: 'kitchen', name: 'The Cozy Kitchen', place: 'Level 2 · breakfast',
    blurb: 'Tea is on. The cat is judging you.',
    diffs: [
      d('clock', 500, 92, 40, 'moved', 'the clock hands jump'),
      d('curtain', 86, 128, 40, 'color', 'the curtains change colour'),
      d('mug', 322, 372, 32, 'color', 'the mug is a different colour'),
      d('cat', 512, 430, 44, 'gone', 'the cat leaves its cushion'),
      d('apple', 238, 302, 30, 'gone', 'an apple is eaten'),
      d('kettle', 118, 282, 38, 'color', 'the kettle changes colour'),
      d('picture', 372, 110, 40, 'shape', 'the wall picture changes'),
      d('plant', 548, 300, 38, 'color', 'the plant pot is repainted'),
    ],
  },
  {
    id: 'garden', name: 'Garden Picnic', place: 'Level 3 · the lawn',
    blurb: 'Blanket down, sandwiches out, kite up.',
    diffs: [
      d('kite', 470, 84, 42, 'gone', 'the kite drifts away'),
      d('butterfly', 128, 190, 34, 'color', 'the butterfly changes wings'),
      d('apples', 118, 218, 46, 'gone', 'apples vanish from the tree'),
      d('blanket', 320, 424, 48, 'color', 'the blanket checks change'),
      d('birdhouse', 528, 214, 36, 'color', 'the birdhouse is repainted'),
      d('can', 478, 438, 36, 'color', 'the watering can changes colour'),
      d('duck', 150, 452, 38, 'added', 'a duckling joins the pond'),
      d('flowers', 420, 330, 40, 'color', 'a flower bed changes colour'),
      d('hat', 250, 368, 34, 'gone', 'the sun hat is taken'),
    ],
  },
  {
    id: 'market', name: 'Night Market', place: 'Level 4 · lantern row',
    blurb: 'Lanterns, dumplings and string lights.',
    diffs: [
      d('moon', 536, 70, 38, 'shape', 'the moon becomes a crescent'),
      d('lantern', 110, 150, 38, 'color', 'a lantern changes colour'),
      d('awning', 300, 218, 48, 'color', 'the middle awning changes'),
      d('balloons', 512, 250, 42, 'gone', 'the balloons float off'),
      d('bulb', 404, 128, 32, 'gone', 'a string-light bulb goes out'),
      d('oranges', 150, 316, 40, 'color', 'the fruit pile changes'),
      d('banner', 300, 96, 42, 'shape', 'the banner star changes'),
      d('cat', 430, 452, 38, 'added', 'a market cat appears'),
      d('sign', 84, 300, 36, 'color', 'the stall sign changes colour'),
    ],
  },
  {
    id: 'station', name: 'Orbital Station', place: 'Level 5 · deck seven',
    blurb: 'Zero gravity, full attention required.',
    diffs: [
      d('ring', 170, 150, 52, 'gone', 'the planet loses its ring'),
      d('comet', 290, 90, 36, 'added', 'a comet streaks past'),
      d('patch', 301, 314, 32, 'color', 'the astronaut patch changes'),
      d('robot', 500, 392, 44, 'color', 'the robot eye changes colour'),
      d('panel', 118, 426, 36, 'color', 'a console light changes'),
      d('flower', 536, 196, 36, 'gone', 'the dome flower closes'),
      d('dish', 448, 316, 40, 'moved', 'the dish turns'),
      d('wrench', 262, 132, 34, 'gone', 'the floating wrench drifts off'),
    ],
  },
  {
    id: 'snow', name: 'Snow Village', place: 'Level 6 · first snow',
    blurb: 'Aurora overhead, cocoa somewhere nearby.',
    diffs: [
      d('aurora', 300, 70, 52, 'color', 'the aurora shifts colour'),
      d('star', 96, 150, 36, 'gone', 'the pine star is taken down'),
      d('scarf', 430, 348, 38, 'color', 'the snowman scarf changes'),
      d('window', 210, 300, 36, 'color', 'a cottage window lights up'),
      d('smoke', 330, 190, 38, 'gone', 'the chimney smoke stops'),
      d('sled', 140, 448, 44, 'color', 'the sled is repainted'),
      d('rabbit', 530, 452, 38, 'added', 'a rabbit hops in'),
      d('wreath', 282, 356, 34, 'color', 'the door wreath changes'),
      d('lamp', 512, 300, 36, 'shape', 'the street lamp goes out'),
    ],
  },
];
