export const GAMES = [
  { id: 'core-sample', title: 'Core Sample', pattern: 'folds', what: 'Steer a drill through the gaps in the rock. It speeds up the deeper you go.', play: 'Left and right arrows, or drag', unit: 'points' },
  { id: 'canary', title: 'Canary', pattern: 'blocks', what: 'Fill the buffer as far as you dare. Touch the canary and the program dies.', play: 'Hold Space, or hold the button', unit: 'points' },
  { id: 'least-privilege', title: 'Least Privilege', pattern: 'territories', what: 'Cut every route from the intern to root, using as few cuts as possible.', play: 'Click a line, or Tab and Enter', unit: 'networks' },
  { id: 'worm', title: 'Worm', pattern: 'spiral', what: 'Spread from host to host. You get longer and faster, and the firewalls go up.', play: 'Arrow keys, or swipe', unit: 'points' },
  { id: 'port-knock', title: 'Port Knock', pattern: 'grid', what: 'Watch the ports light up, then knock in the same order. It grows by one each time.', play: 'Click the ports, or press 1 to 9', unit: 'ports' },
  { id: 'parity', title: 'Parity', pattern: 'ripples', what: 'Turn every bit to zero. Each flip takes its neighbours with it.', play: 'Click a bit, or Tab and Enter', unit: 'boards' },
] as const;
