import { best, keep } from '../elements/score';
import { network, routeLeft, type Network } from '../logic/network';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag: string, to: Element, attrs: Record<string, string | number>) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); to.append(e); return e; };

class PrivilegeGame extends HTMLElement {
  connectedCallback() {
    const svg = this.querySelector('svg')!, cover = this.querySelector<HTMLElement>('.cover')!, note = this.querySelector('.note')!, say = this.querySelector('.say')!;
    const start = this.querySelector<HTMLButtonElement>('[data-start]')!, check = this.querySelector<HTMLButtonElement>('[data-check]')!;
    const put = (name: string, v: string | number) => { this.querySelector(`[data-${name}]`)!.textContent = String(v); };
    let level = 0, mistakes = 0, net: Network = network(0, Math.random), cut = new Set<number>(), playing = false, wires: Element[] = [];

    const draw = () => {
      const box = svg.getBoundingClientRect(), w = box.width, h = box.height, small = w < 560;
      if (w < 10) return;
      svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.classList.toggle('small', small);
      // On narrow screens the network runs from top to bottom, and neighbours sit at two heights so their names fit.
      const at = (i: number) => { const n = net.nodes[i], along = n.x, across = n.y, step = i === 0 || i === net.nodes.length - 1 ? 0 : i % 2 ? -18 : 18; return small ? { x: 46 + across * (w - 92), y: 30 + along * (h - 60) + step } : { x: 54 + along * (w - 108), y: 24 + across * (h - 48) }; };
      wires = net.links.map((l, i) => {
        const a = at(l.from), b = at(l.to), name = `${net.nodes[l.from].name} to ${net.nodes[l.to].name}`;
        const g = el('g', svg, { class: 'link', tabindex: playing ? 0 : -1, role: 'button', 'aria-label': name, 'aria-pressed': cut.has(i) ? 'true' : 'false' });
        const d = `M${a.x} ${a.y}L${b.x} ${b.y}`;
        el('path', g, { class: 'wire', d }); el('path', g, { class: 'grab', d });
        g.classList.toggle('cut', cut.has(i));
        g.addEventListener('click', () => toggle(i));
        g.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); toggle(i); } });
        return g;
      });
      net.nodes.forEach((n, i) => {
        const p = at(i), wide = small ? n.name.length * 7.4 + 12 : n.name.length * 8.6 + 20;
        const g = el('g', svg, { class: `node${i === 0 ? ' first' : i === net.nodes.length - 1 ? ' last' : ''}` });
        el('rect', g, { x: p.x - wide / 2, y: p.y - 16, width: wide, height: 32 });
        el('text', g, { x: p.x, y: p.y }).textContent = n.name;
      });
    };
    const tally = () => { put('points', level); put('cuts', `${cut.size} of ${net.fewest}`); put('lives', `${mistakes} of 3`); check.disabled = !playing || cut.size !== net.fewest; };
    const toggle = (i: number) => {
      if (!playing) return;
      wires.forEach((w) => w.classList.remove('open'));
      if (cut.has(i)) cut.delete(i);
      else if (cut.size < net.fewest) cut.add(i);
      else { say.textContent = `You only have ${net.fewest} cuts. Mend one first.`; return; }
      wires[i].classList.toggle('cut', cut.has(i)); wires[i].setAttribute('aria-pressed', String(cut.has(i)));
      say.textContent = cut.size === net.fewest ? 'All cuts used. Check it?' : `${net.fewest - cut.size} left to cut.`;
      tally();
    };
    const deal = () => { net = network(level, Math.random); cut = new Set(); say.textContent = `Stop the intern with ${net.fewest} cuts.`; draw(); tally(); };
    const over = () => {
      playing = false;
      const record = keep('least-privilege', level);
      put('best', best('least-privilege')); tally();
      note.textContent = `${level} ${level === 1 ? 'network' : 'networks'} secured. ${record ? 'Your best yet.' : `Your best is ${best('least-privilege')}.`}`;
      start.textContent = 'Play again'; cover.hidden = false; start.focus({ preventScroll: true });
    };
    check.addEventListener('click', () => {
      const route = routeLeft(net, cut);
      if (!route) { level++; playing = false; tally(); say.textContent = 'Root is out of reach.'; setTimeout(() => { playing = true; deal(); }, 1000); return; }
      mistakes++;
      route.forEach((i) => wires[i].classList.add('open'));
      say.textContent = `Still open: ${['intern', ...route.map((i) => net.nodes[net.links[i].to].name)].join(', ')}.`;
      tally();
      if (mistakes === 3) { playing = false; tally(); setTimeout(over, 1800); }
    });
    start.addEventListener('click', () => { level = 0; mistakes = 0; playing = true; cover.hidden = true; deal(); });
    put('best', best('least-privilege')); tally();
    new ResizeObserver(draw).observe(svg);
  }
}
customElements.define('privilege-game', PrivilegeGame);
