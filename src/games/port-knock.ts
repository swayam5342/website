import { best, keep } from '../elements/score';
import { lit, longer, PORTS } from '../logic/knock';

class PortKnock extends HTMLElement {
  connectedCallback() {
    const ports = [...this.querySelectorAll<HTMLButtonElement>('.ports button')], cover = this.querySelector<HTMLElement>('.cover')!, note = this.querySelector('.note')!, say = this.querySelector('.say')!, start = this.querySelector<HTMLButtonElement>('[data-start]')!;
    const put = (name: string, v: string | number) => { this.querySelector(`[data-${name}]`)!.textContent = String(v); };
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let knock: number[] = [], done = 0, listening = false;

    const flash = async (i: number, ms: number, look = 'on') => { ports[i].classList.add(look); await wait(ms); ports[i].classList.remove(look); };
    const next = async () => {
      knock = longer(knock, Math.random); done = 0;
      put('length', knock.length); say.textContent = 'Watch the knock.';
      await wait(650);
      for (const i of knock) { await flash(i, lit(knock.length)); await wait(110); }
      listening = true; say.textContent = 'Your turn. Repeat it.';
    };
    const press = async (i: number) => {
      if (!listening) return;
      if (i !== knock[done]) {
        listening = false;
        say.textContent = `Refused. The next port was ${PORTS[knock[done]]}.`;
        await flash(knock[done], 1100, 'missed');
        const score = knock.length - 1, record = keep('port-knock', score);
        put('best', best('port-knock'));
        note.textContent = `You remembered ${score} ${score === 1 ? 'port' : 'ports'}. ${record ? 'Your best yet.' : `Your best is ${best('port-knock')}.`}`;
        start.textContent = 'Knock again'; cover.hidden = false; start.focus({ preventScroll: true });
        return;
      }
      flash(i, 160);
      if (++done < knock.length) return;
      listening = false; put('points', knock.length); say.textContent = 'The door opens. One more port.';
      await wait(500);
      next();
    };

    start.addEventListener('click', () => { knock = []; put('points', 0); cover.hidden = true; this.focus({ preventScroll: true }); next(); });
    ports.forEach((b, i) => b.addEventListener('click', () => press(i)));
    this.addEventListener('keydown', (e) => { if (/^[1-9]$/.test(e.key) && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) press(+e.key - 1); });
    put('best', best('port-knock'));
  }
}
customElements.define('port-knock', PortKnock);
