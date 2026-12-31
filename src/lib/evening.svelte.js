import { Tween, prefersReducedMotion } from 'svelte/motion';
import { cubicInOut } from 'svelte/easing';
import { turnTo } from './geometry.js';
import { SAMPLE } from './sample.js';
import { fromLink } from './link.js';
import { sound } from './sound.svelte.js';
import { loadMine, loadWish, saveGift, saveMine, saveWish } from './storage.js';

const seconds = () => performance.now() / 1000;
const smooth = { easing: cubicInOut };
const over = (ms) => ({ duration: prefersReducedMotion.current ? 0 : ms });
const NOW = { duration: 0 };

// The evening in order: blow out the candles, cut every slice, make a wish.
// Fields marked $state redraw whatever uses them when they change.
class Evening {
  cake = $state.raw(SAMPLE);
  wish = $state(null);
  own = $state(false); // this browser has a saved cake
  viewing = $state(false); // the cake came from someone's link

  lit = $state(true);
  // What the panel shows: lit, cut, win, wish or end. null while the cake moves.
  screen = $state.raw({ name: 'lit', i: 0 });

  now = $state(0);
  blowing = $state(false);
  out = $state.raw([]); // when each candle went out
  gone = $state.raw(new Set()); // slices already eaten
  pulled = $state(null); // the slice on the small plate
  knife = $state.raw(null);
  confetti = $state(0); // when it started, 0 for none

  // Tweens slide from one value to the next
  light = new Tween(0.8, smooth);
  turn = new Tween(0, smooth);
  pullOut = new Tween(0, smooth);
  slideOff = new Tween(0, smooth);

  moving = false;
  #i = 0;
  #blown = 0;
  #round = 0; // goes up on every restart, so that a half-finished move knows to give up

  get count() {
    return this.cake.moments.length;
  }

  // Made in this browser for someone else. It never replaces the person's own cake.
  get gift() {
    return !!this.cake.to && !this.viewing;
  }

  // A cake in the link comes first, then the one saved here, then the sample
  load() {
    const linked = fromLink();
    const mine = loadMine();
    this.viewing = !!linked;
    this.own = !!mine;
    this.#serve(linked ?? mine ?? SAMPLE);
  }

  saveCake(cake) {
    if (cake.to) saveGift(cake);
    else {
      saveMine(cake);
      this.own = true;
    }
    this.viewing = false;
    this.#serve(cake);
  }

  #serve(cake) {
    this.cake = cake;
    this.wish = cake.to ? null : loadWish(cake.year); // the wish belongs to your own cake
    this.replay();
  }

  replay() {
    this.#round++;
    this.moving = false;
    this.#i = 0;
    this.#blown = 0;
    this.now = seconds();
    this.lit = true;
    this.blowing = false;
    this.out = [];
    this.gone = new Set();
    this.pulled = null;
    this.knife = null;
    this.confetti = 0;
    this.light.set(0.8, NOW);
    this.turn.set(turnTo(this.cake, 0) + 20, NOW);
    this.#show('lit');
  }

  #show(name) {
    this.screen = { name, i: this.#i };
  }

  // Someone blew for this many seconds. Each candle needs a bit more breath, but big cakes stay quick.
  blow(duration) {
    if (this.out.length >= this.count) return;
    this.now = seconds();
    this.#blown += duration;
    const out = Math.min(this.count, Math.floor(this.#blown / Math.min(0.38, 3 / this.count)));
    if (out > this.out.length) sound.candleOut();
    this.out = Array.from({ length: out }, (_, j) => this.out[j] ?? this.now);
    this.light.set(0.8 - (0.35 * out) / this.count, NOW);
    if (out === this.count) {
      const round = this.#round;
      setTimeout(() => round === this.#round && this.#lightsOn(), 1100);
    }
  }

  async #lightsOn() {
    this.blowing = false;
    this.lit = false;
    this.screen = null;
    this.#throwConfetti();
    const done = await this.#move(() =>
      Promise.all([this.light.set(1, over(700)), this.turn.set(turnTo(this.cake, 0), over(700))]),
    );
    if (!done) return;
    this.#show('cut');
  }

  // One tap or swipe: clears the last slice away, then cuts the one behind it
  async cut() {
    const { name } = this.screen ?? {};
    if (this.moving || (name !== 'cut' && name !== 'win')) return;
    this.screen = null; // nothing to tap until the slice has landed
    if (name === 'win') {
      if (!(await this.#clearPlate())) return;
      if (this.#i === this.count) {
        if (this.viewing || this.gift) this.finish();
        else this.#show('wish');
        return;
      }
    }
    this.pullOut.set(0, NOW);
    this.slideOff.set(0, NOW);
    this.pulled = this.#i;
    sound.cut();
    if (!(await this.#move(() => this.pullOut.set(1, over(700))))) return;
    this.#show('win');
  }

  async #clearPlate() {
    if (!(await this.#move(() => this.slideOff.set(420, over(300))))) return false;
    this.gone = new Set([...this.gone, this.#i]);
    this.pulled = null;
    this.#i++;
    return this.#move(() => this.turn.set(turnTo(this.cake, this.#i), over(400)));
  }

  askForWish() {
    this.#show('wish');
  }

  makeWish(text) {
    this.wish = text;
    saveWish(this.cake.year, text);
    this.finish();
  }

  finish() {
    this.gone = new Set();
    this.pulled = null;
    this.turn.set(turnTo(this.cake, 0), NOW);
    this.#throwConfetti();
    sound.finish();
    this.#show('end');
  }

  #throwConfetti() {
    this.now = seconds();
    this.confetti = prefersReducedMotion.current ? 0 : this.now;
  }

  // Runs an animation. Answers false if the cake was restarted before it ended.
  async #move(animate) {
    const round = this.#round;
    this.moving = true;
    await animate();
    if (round !== this.#round) return false;
    this.moving = false;
    return true;
  }

  // Keeps time for the flames, the breath and the confetti. Returns a way to stop.
  start() {
    let frame;
    let last = performance.now();
    let flickered = 0;
    const tick = (time) => {
      const passed = Math.min(0.05, Math.max(0, time - last) / 1000);
      last = time;
      if (this.lit && this.blowing) this.blow(passed);
      const flicker = this.lit && !prefersReducedMotion.current && time - flickered > 60;
      if (this.blowing || this.confetti || flicker) {
        this.now = seconds();
        flickered = time;
      }
      if (this.confetti && this.now - this.confetti > 4) this.confetti = 0;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }
}

export const evening = new Evening();
