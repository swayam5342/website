import { press } from '../press/paint';
import { whileSeen } from './later';

/** An arcade joystick, swaying as if somebody is playing. */
class JoyStick extends HTMLElement {
  connectedCallback() {
    const canvas = this.querySelector('canvas')!;
    whileSeen(this, (time) => {
      const lean = Math.sin(time / 700) * 0.34 + Math.sin(time / 1130) * 0.16, sin = Math.sin(lean), cos = Math.cos(lean), long = 1.75, foot = -0.8;
      const pushed = Math.sin(time / 420) > 0.6 ? 0.07 : 0;
      press(canvas, (x, y, w, h) => {
        const X = ((x - w / 2) / h) * 4.3, Y = (-(y - h / 2) / h) * 4.3;
        // The ball, lit from the top left.
        const bx = (X - sin * long) / 0.62, by = (Y - foot - cos * long) / 0.62, ball = Math.hypot(bx, by);
        if (ball < 1) return ball > 0.93 ? 3 : Math.min(2.9, Math.max(0.4, 1.95 - (bx * -0.55 + by * 0.65 + Math.sqrt(1 - ball * ball) * 0.5) * 1.35));
        // The stick, from the middle of the base up to the ball.
        const up = X * sin + (Y - foot) * cos, across = X * cos - (Y - foot) * sin;
        if (up > 0 && up < long && Math.abs(across) < 0.15) return Math.abs(across) > 0.1 ? 3 : 1 + across * 4;
        // The base: a round top with a collar and a button, and the side below it.
        const top = Math.hypot(X / 1.7, (Y - foot) / 0.56);
        if (Math.hypot(X / 0.42, (Y - foot) / 0.15) < 1) return 3;
        const button = Math.hypot((X - 1) / 0.33, (Y - foot + 0.08 - 0.1 + pushed) / 0.12);
        if (button < 1) return 2;
        if (Math.hypot((X - 1) / 0.37, (Y - foot + 0.08) / 0.15) < 1) return 3;
        if (top < 1) return top > 0.95 ? 3 : 0.75 + (X + 1.7) * 0.14;
        if (Math.abs(X) < 1.7 && Y < foot) {
          const floor = foot - 0.62 - 0.56 * Math.sqrt(1 - (X / 1.7) ** 2);
          if (Y > floor) return Y < floor + 0.06 || Math.abs(X) > 1.65 ? 3 : 1.75 + (X + 1.7) * 0.32;
        }
        return 0;
      });
    });
  }
}
customElements.define('joy-stick', JoyStick);
