import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toDots, type Method } from '../src/logic/dots.ts';
import { aes, sources } from '../src/logic/aes.ts';
import { des, toBits, toHex } from '../src/logic/des.ts';
import { combine, randomKey } from '../src/logic/keys.ts';
import { averageFirst, averageWait, inOrder, takingTurns } from '../src/logic/turns.ts';
import { route, trips } from '../src/logic/walk.ts';
import { cover } from '../src/press/covers.ts';
import { inkAt, sequence, THRESHOLDS } from '../src/press/tone.ts';
import { round, score } from '../src/logic/buffer.ts';
import { DRILL_Y, Drill } from '../src/logic/drill.ts';
import { createCipheriv, createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { assemble } from '../src/demos/cpu/assembler.ts';
import { SCREEN, SCREEN_BYTES, SIDE, toPixels } from '../src/demos/cpu/screen.ts';
import { assemble as subleq, Machine, SourceError } from '../src/demos/subleq/machine.ts';
import { BASE, SCHEMES } from '../src/schemes.ts';
import { network, routeLeft } from '../src/logic/network.ts';
import { board, flip } from '../src/logic/parity.ts';
import { ACROSS, DOWN, Worm } from '../src/logic/worm.ts';
import { Drive, LANES, STAGE, TOP } from '../src/logic/drive.ts';
import { Fragment } from '../src/logic/fragment.ts';
import { between, Tunnel } from '../src/logic/tunnel.ts';

test('the threshold grid holds every step once', () => {
  assert.equal(new Set(THRESHOLDS).size, 64);
  assert.ok(Math.min(...THRESHOLDS) > 0 && Math.max(...THRESHOLDS) < 1);
});

test('every method but nearest keeps the average tone', () => {
  const w = 128, h = 128, tones = new Float32Array(w * h).fill(1.3);
  const mean = (m: Method) => toDots(tones, w, h, 3, m, sequence(7)).out.reduce((a, b) => a + b, 0) / (w * h);
  for (const m of ['random', 'ordered', 'passed-on'] as const) assert.ok(Math.abs(mean(m) - 1.3) < 0.02, `${m} gave ${mean(m)}`);
  assert.equal(mean('nearest'), 1);
});

test('turns: the example in the article', () => {
  const needs = [5, 6, 3, 2], a = inOrder(needs), b = takingTurns(needs, 1);
  assert.equal(b.map((i) => 'ABCD'[i]).join(''), 'ABCDABCDABCABABB');
  assert.equal(averageWait(a, needs), 7.5);
  assert.equal(averageWait(b, needs), 8.25);
  assert.equal(averageFirst(b, needs), 1.5);
  assert.deepEqual(takingTurns(needs, 6), a);
});

test('walk: the counts in the article', () => {
  const n = (d: 'rows' | 'columns', lines: number) => trips(d, lines).filter(Boolean).length;
  assert.equal(new Set(route('columns')).size, 256);
  assert.equal(n('rows', 2), 32);
  assert.equal(n('columns', 14), 256);
  assert.equal(n('columns', 16), 32);
});

test('keys: twice is the same as never, and a shared key cancels out', () => {
  const a = randomKey(), b = randomKey(), k = randomKey();
  assert.deepEqual(combine(combine(a, k), k), a);
  assert.deepEqual(combine(combine(a, k), combine(b, k)), combine(a, b));
});

test('a title always gets the same cover', () => {
  const draw = (t: string) => { const f = cover(t, 'territories'); return Array.from({ length: 900 }, (_, i) => inkAt(f(i % 30, (i / 30) | 0, 30, 30), i % 30, (i / 30) | 0)).join(''); };
  assert.equal(draw('One'), draw('One'));
  assert.notEqual(draw('One'), draw('Two'));
});

test('Core Sample: a careful player can always get through', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const g = new Drill(sequence(seed));
    for (let i = 0; i < 60 * 90 && !g.over; i++) {
      const y = g.depth + DRILL_Y, seam = g.seams.find((s) => s.y > y - 4)!;
      let want = seam.gap;
      const rock = g.rocks.find((r) => r.y + r.r > y - 3 && r.y - r.r < y + 22 && Math.abs(r.x - g.x) < r.r + 4);
      if (rock && Math.abs(rock.y - y) < Math.abs(seam.y - y)) want = rock.x + (g.x < rock.x ? -1 : 1) * (rock.r + 6);
      g.step(1 / 60, Math.abs(want - g.x) < 1 ? 0 : Math.sign(want - g.x));
    }
    assert.ok(!g.over, `seed ${seed} ended at ${Math.floor(g.depth)}`);
  }
});

test('Canary: full is best, one byte over is nothing', () => {
  const r = round(3, sequence(4));
  assert.equal(score(r, r.size), 150);
  assert.ok(score(r, r.size - 1) < 100);
  assert.equal(score(r, r.size + 1), 0);
});

test('Least Privilege: the target can be met and never beaten', () => {
  for (let level = 0; level < 9; level++) {
    const net = network(level, sequence(level + 3)), n = net.links.length;
    const blocks = (size: number, from = 0, cut = new Set<number>()): boolean => {
      if (cut.size === size) return routeLeft(net, cut) === null;
      for (let i = from; i < n; i++) { cut.add(i); if (blocks(size, i + 1, cut)) return true; cut.delete(i); }
      return false;
    };
    assert.ok(net.fewest >= 2 && net.links.filter((l) => l.from === 0).length > net.fewest, `level ${level} needs ${net.fewest}`);
    assert.ok(blocks(net.fewest), `level ${level} can be solved`);
    assert.ok(!blocks(net.fewest - 1), `level ${level} can't be beaten`);
  }
});

test('Parity: every board can be cleared with flips to spare', () => {
  for (let level = 0; level < 20; level++) for (let seed = 0; seed < 20; seed++) {
    const b = board(level, sequence(seed));
    assert.ok(b.bits.includes(1) && b.answer.length < b.flips);
    assert.ok(!b.answer.reduce((bits, i) => flip(bits, b.side, i), b.bits).includes(1), `level ${level}, seed ${seed}`);
  }
});

test('Worm: it wraps, grows, ignores turning back, and dies on itself or a firewall', () => {
  const g = new Worm(sequence(1));
  g.host = 0;
  g.turn('left');
  for (let i = 0; i < ACROSS; i++) g.step();
  assert.ok(!g.over);
  assert.equal(g.body[0], 9 * ACROSS + 8);
  g.host = g.body[0] + 1; g.step();
  assert.equal(g.body.length, 4);
  g.walls = [g.body[0] + 1]; g.step();
  assert.ok(g.over);
  const curl = new Worm(sequence(1));
  curl.body.push(9 * ACROSS + 5, 9 * ACROSS + 4); curl.host = 0;
  for (const way of ['up', 'left', 'down'] as const) { curl.turn(way); curl.step(); }
  assert.ok(curl.over);
});

test('Worm: firewalls never touch, and hosts land on free cells', () => {
  const g = new Worm(sequence(5));
  for (let i = 0; i < 120; i++) {
    // Put the worm just behind its next host, so it always eats.
    const x = g.host % ACROSS, y = Math.floor(g.host / ACROSS), back = y * ACROSS + ((x + ACROSS - 1) % ACROSS);
    g.body = [back]; g.walls = g.walls.filter((w) => w !== back);
    g.step();
    assert.ok(!g.over && !g.walls.includes(g.host) && !g.body.includes(g.host));
  }
  assert.ok(g.walls.length > 20);
  for (const a of g.walls) for (const b of g.walls) if (a !== b) {
    const x = Math.abs((a % ACROSS) - (b % ACROSS)), y = Math.abs(Math.floor(a / ACROSS) - Math.floor(b / ACROSS));
    assert.ok(Math.max(Math.min(x, ACROSS - x), Math.min(y, DOWN - y)) > 1);
  }
});

test('colour schemes: links and labels are easy to read', () => {
  const light = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  assert.equal(new Set(SCHEMES.map((s) => s.id)).size, SCHEMES.length);
  const css = readFileSync(new URL('../src/styles/site.css', import.meta.url), 'utf8'), pair = (p: string[]) => `light-dark(${p.join(', ')})`;
  for (const line of [`--bg: ${pair(BASE.paper)}`, `--act: ${pair(BASE.act)}`, `--i1: ${BASE.i1}`, `--i2: ${pair(BASE.i2)}`, `--i3: ${pair(BASE.i3)}`]) assert.ok(css.includes(`${line};`), `site.css should say ${line}`);
  for (const s of [BASE, ...SCHEMES]) for (const mode of [0, 1])
    for (const [a, b] of [[s.act[mode], s.paper[mode]], ['#17061f', s.i1], ['#17061f', s.i2[mode]], ['#e6f7f8', s.i3[mode]]])
      assert.ok(contrast(a, b) >= 4.5, `${s.id}: ${a} on ${b}`);
});

/** Loads one of the 6502 examples into the real emulator. */
async function machine(name: string) {
  const folder = new URL('../src/demos/cpu/', import.meta.url);
  const { default: create } = await import(new URL('emu6502.js', folder).href);
  const m = await create({ wasmBinary: readFileSync(new URL('emu6502.wasm', folder)) });
  const made = assemble(readFileSync(new URL(`examples/${name}.asm`, folder), 'utf8'));
  assert.deepEqual(made.errors, []);
  m._emu_init();
  const at = m._malloc(0x10000);
  for (const s of made.segments) { m.HEAPU8.set(s.bytes, at); m._emu_load(at, s.bytes.length, s.addr); }
  m._emu_reset(made.entry);
  return { m, at: made.symbols };
}

/** Runs an example and gives back its screen, one number (0 to 3) for each pixel. */
async function screenAfter(name: string, cycles: number, keys = '') {
  const { m } = await machine(name);
  for (const k of keys) { m._emu_key(k.charCodeAt(0)); m._emu_run_cycles(400); }
  m._emu_run_cycles(cycles);
  const out = new Uint32Array(SIDE * SIDE), from = m._emu_mem() + SCREEN;
  toPixels(m.HEAPU8.subarray(from, from + SCREEN_BYTES), Uint32Array.from([0, 1, 2, 3]), out);
  return { out, halted: m._emu_halted() === 1 };
}

test('6502 screen: the triangle program gets all 65,536 pixels right', async () => {
  const { out, halted } = await screenAfter('screen_triangle', 20_000_000);
  assert.ok(halted);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) assert.equal(out[y * SIDE + x], x & y ? 0 : y >> 6 || 2, `pixel ${x}, ${y}`);
});

test('6502 screen: drawing with keys moves, changes ink and wraps', async () => {
  const { out } = await screenAfter('screen_draw', 2000, 'dD3s');
  const lit = [...out.keys()].filter((i) => out[i]).map((i) => [i % SIDE, Math.floor(i / SIDE), out[i]]);
  assert.deepEqual(lit, [[128, 128, 2], [129, 128, 2], [130, 128, 3], [130, 129, 3]]);
  const far = await screenAfter('screen_draw', 2000, 'a'.repeat(129));
  assert.equal(far.out[128 * SIDE + 255], 2);
  const clear = await screenAfter('screen_draw', 400_000, 'ddc');
  assert.equal(clear.out.filter(Boolean).length, 1);
});

test('6502 screen: the weave fills every byte', async () => {
  // One pass is 16,384 bytes at 21 cycles each, a little under 350,000.
  const { out } = await screenAfter('screen_weave', 350_000);
  for (let i = SCREEN_BYTES / 2; i < SCREEN_BYTES; i++) {
    const byte = ((i & 255) ^ ((SCREEN + i) >> 8)) & 255;
    assert.equal((out[i * 4] << 6) | (out[i * 4 + 1] << 4) | (out[i * 4 + 2] << 2) | out[i * 4 + 3], byte, `byte ${i}`);
  }
});

test('6502 snake: waits, eats, grows, crashes and starts again', async () => {
  const { m, at } = await machine('screen_snake');
  const ram = (a: number) => m.HEAPU8[m._emu_mem() + a];
  const map = () => [...m.HEAPU8.subarray(m._emu_mem() + at.MAP, m._emu_mem() + at.MAP + 1024)] as number[];
  const length = () => map().filter((v) => (v & 0x30) === at.SNAKE).length;
  const score = () => ram(at.SCORE).toString(16);
  const press = (k: string) => m._emu_key(k.charCodeAt(0));
  /** Runs to the next move. False if the snake crashed instead. */
  const move = () => {
    const x = ram(at.HX), y = ram(at.HY);
    for (let i = 0; i < 2000 && ram(at.HX) === x && ram(at.HY) === y; i++) m._emu_run_cycles(100);
    m._emu_run_cycles(3000);
    return m._emu_out_len() === 0;
  };

  m._emu_run_cycles(2_000_000);
  assert.deepEqual([ram(at.HX), ram(at.HY), length()], [10, 16, 3], 'it should wait for a key');

  press('a'); // straight back into itself, so ignored
  assert.ok(move());
  assert.deepEqual([ram(at.HX), ram(at.HY)], [11, 16]);

  // Heads for the pellet, taking any safe turn when the direct way is blocked.
  for (let n = 0; n < 3000 && Number(score()) < 12; n++) {
    const now = map(), x = ram(at.HX), y = ram(at.HY), goal = now.indexOf(at.FOOD), dir = ram(at.DIR);
    const best = [0, 1, 2, 3].filter((d) => d !== (dir ^ 2)).map((d) => ({ d, x: x + [0, -1, 0, 1][d], y: y + [-1, 0, 1, 0][d] }))
      .filter((s) => [at.EMPTY, at.FOOD].includes(now[s.y * 32 + s.x]))
      .sort((a, b) => Math.abs(a.x - goal % 32) + Math.abs(a.y - (goal >> 5)) - Math.abs(b.x - goal % 32) - Math.abs(b.y - (goal >> 5)))[0];
    if (best && best.d !== dir) press('wasd'[best.d]);
    assert.ok(move(), 'the player should not crash');
    assert.equal(length(), 3 + Number(score()));
  }
  assert.equal(score(), '12');
  assert.equal(ram(at.DELAY), 40 - 12);

  // The picture matches the map: one ink in the middle of each kind of square.
  const out = new Uint32Array(SIDE * SIDE), from = m._emu_mem() + SCREEN;
  toPixels(m.HEAPU8.subarray(from, from + SCREEN_BYTES), Uint32Array.from([0, 1, 2, 3]), out);
  map().forEach((v, i) => assert.equal(out[((i >> 5) * 8 + 4) * SIDE + (i % 32) * 8 + 4], [0, 2, 3, 1][v >> 4], `square ${i}`));

  for (let i = 0; i < 40 && move(); i++);
  const said = Buffer.from(m.HEAPU8.slice(m._emu_out_ptr(), m._emu_out_ptr() + m._emu_out_len())).toString();
  assert.equal(said, 'Space to play again. Score: 012\n');
  press(' ');
  m._emu_run_cycles(2_000_000);
  assert.deepEqual([score(), length()], ['0', 3]);
});

test('Hot Path: careful driving goes further than none, and crashes only slow you down', () => {
  const race = (drive: (d: Drive) => number, seed: number) => {
    const d = new Drive(sequence(seed));
    let crashes = 0;
    for (let i = 0; i < 60 * 600 && !d.over; i++) { const was = d.shaken; d.step(1 / 60, drive(d)); if (d.shaken > was) crashes++; assert.ok(d.speed >= 0 && d.speed <= TOP && Math.abs(d.x) <= 1.9); }
    assert.ok(d.over, 'the clock always runs out in the end');
    return { z: d.z, crashes, passed: d.passed };
  };
  // Aims for the lane whose next car is furthest away, and leans into the bend.
  const careful = (d: Drive) => {
    const free = (x: number) => Math.min(...d.cars.filter((c) => c.z > d.z - 5 && Math.abs(c.x - x) < 0.45).map((c) => c.z - d.z), 300);
    const lane = [...LANES].sort((a, b) => free(b) - Math.abs(b - d.x) * 25 - free(a) + Math.abs(a - d.x) * 25)[0];
    return Math.max(-1, Math.min(1, (lane - d.x) * 6 + d.curve(d.z) / 0.0045 * 0.6));
  };
  for (const seed of [1, 2, 3]) {
    const good = race(careful, seed), none = race(() => 0, seed);
    assert.ok(good.z > none.z * 1.5 && good.z > 3 * STAGE, `${good.z} m against ${none.z} m`);
    assert.ok(good.passed > 40 && good.crashes < good.passed / 4, `${good.passed} passed, ${good.crashes} crashes`);
  }
});

test('Tunnel: every opening can be reached, and missing one ends the run', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const t = new Tunnel(sequence(seed));
    for (let i = 0; i < 60 * 400 && t.passed < 200; i++) {
      const next = t.gates.find((g) => !g.lit)!, off = between(t.angle, next.open);
      t.step(1 / 60, Math.max(-1, Math.min(1, off * 12)));
      assert.ok(!t.over, `seed ${seed} stopped at gate ${t.passed}`);
    }
    assert.equal(t.passed, 200);
  }
  const still = new Tunnel(sequence(9));
  for (let i = 0; i < 60 * 60 && !still.over; i++) still.step(1 / 60, 0);
  assert.ok(still.over);
});

test('Fragment: packets split in two, waves follow each other, and three hits end it', () => {
  const f = new Fragment(sequence(4), 160);
  assert.equal(f.packets.length, 3);
  const big = f.packets[0];
  f.shots.push({ x: big.x, y: big.y, vx: 0, vy: 0, life: 1 });
  f.step(1 / 60, 0, false, false);
  assert.deepEqual([f.points, f.packets.filter((p) => p.size === 1).length, f.packets.length], [20, 2, 4]);
  f.packets = [];
  f.step(1 / 60, 0, false, false);
  assert.deepEqual([f.wave, f.packets.length], [2, 4]);
  assert.ok(f.packets.every((p) => f.apart(p.x, p.y, f.x, f.y) > 20));
  assert.equal(f.apart(1, 1, 159, 99), Math.hypot(2, 2));
  for (let i = 0; i < 60 * 900 && !f.over; i++) { f.step(1 / 60, 0, false, false); assert.ok(f.x >= 0 && f.x < f.wide && f.y >= 0 && f.y < 100); }
  assert.deepEqual([f.over, f.lives], [true, 0]);
});

/** Words, steps and pictures below came out of the Go version, so the two machines agree. */
test('subleq: every example matches the Go version', () => {
  const sha = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex').slice(0, 16);
  const load = (name: string, input = '') => {
    const { words } = subleq(readFileSync(new URL(`../src/demos/subleq/examples/${name}.sqa`, import.meta.url), 'utf8'));
    return { m: new Machine(words, input), sum: sha(words.map((w) => `${w} `).join('')) };
  };
  for (const [name, input, sum, output, steps] of [
    ['hello', '', 'bde31f8b9e356778', 'Hello, world!\n', 178],
    ['echo', 'hi\n', '8dc7b7d5360de506', 'hi\n', 15],
    ['countdown', '', 'f50ac69292277d22', '10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nliftoff\n', 145],
  ] as const) {
    const { m, sum: got } = load(name, input);
    m.run(1000);
    assert.deepEqual([got, m.output, m.steps, m.halted, m.fault], [sum, output, steps, true, ''], name);
  }
  for (const [name, frames, held, sum, steps, picture] of [
    ['paddle', 1000, 0, '07833023b0f35df2', 165_559, '015ec36b9953628f'],
    ['dodge', 1500, 0, '1e9c951237acc36c', 400_971, '53beefedd8c0b990'],
    ['rainbow', 10, 0, 'c2aefa9603ce6b6f', 928_773, '5996e4c9af623001'],
    ['paint', 40, 1, '5b1da80cd69c8226', 2_480, '7aa8798426fa0735'],
  ] as const) {
    const { m, sum: got } = load(name);
    m.held = { x: held, y: held, fire: held };
    for (let i = 0; i < frames; i++) m.run(200_000, true);
    assert.deepEqual([got, m.steps, sha(m.screen), m.fault], [sum, steps, picture, ''], name);
  }
});

test('subleq: mistakes and faults are reported, not run', () => {
  for (const [source, line] of [['a b c', 1], ['\n1 2 3 4', 2], ['x: . 0\nx: . 0', 2], ['. "open', 1], ['. 1+', 1], ['. 3000000000', 1]] as const)
    assert.throws(() => subleq(source), (e) => e instanceof SourceError && e.line === line, source);
  const far = new Machine(subleq('99999 0').words);
  far.run(5);
  assert.deepEqual([far.fault, far.pc, far.steps], ['there is no address 99999', 0, 0]);
});

test('aes: matches the worked example in FIPS 197 and Node on random blocks', () => {
  const bytes = (hex: string) => [...Buffer.from(hex, 'hex')], hex = (b: number[]) => Buffer.from(b).toString('hex');
  const frames = aes(bytes('3243f6a8885a308d313198a2e0370734'), bytes('2b7e151628aed2a6abf7158809cf4f3c')), one = frames.filter((f) => f.round === 1);
  assert.deepEqual(one.map((f) => f.step), ['sub', 'shift', 'mix', 'key']);
  assert.deepEqual(one.map((f) => hex(f.state)), ['d42711aee0bf98f1b8b45de51e415230', 'd4bf5d30e0b452aeb84111f11e2798e5', '046681e5e0cb199a48f8d37a2806264c', 'a49c7ff2689f352b6b5bea43026a5049']);
  assert.equal(hex(frames.at(-1)!.state), '3925841d02dc09fbdc118597196a0b32');
  assert.deepEqual([sources('shift', 1), sources('mix', 6)], [[5], [4, 5, 6, 7]]);
  for (let i = 0; i < 200; i++) {
    const text = randomBytes(16), key = randomBytes(16);
    assert.equal(hex(aes([...text], [...key]).at(-1)!.state), createCipheriv('aes-128-ecb', key, null).update(text).toString('hex'));
  }
});

test('des: matches Node on random blocks, and the same rounds with the keys reversed undo it', () => {
  assert.equal(toHex(des(toBits('0123456789abcdef'), toBits('133457799bbcdff1')).out), '85e813540f0ab405');
  const [first] = des(toBits('0123456789abcdef'), toBits('133457799bbcdff1')).rounds;
  assert.deepEqual([first.expanded, first.sum, first.boxes, first.f].map(toHex), ['7a15557a1555', '6117ba866527', '5c82b597', '234aa9bb']);
  for (let i = 0; i < 200; i++) {
    const text = randomBytes(8), key = randomBytes(8), k = toBits(key.toString('hex')), out = des(toBits(text.toString('hex')), k).out;
    // Triple DES with one key three times is plain DES, which Node no longer offers by itself.
    assert.equal(toHex(out), createCipheriv('des-ede3', Buffer.concat([key, key, key]), null).update(text).toString('hex'));
    assert.equal(toHex(des(out, k, true).out), text.toString('hex'));
  }
});
