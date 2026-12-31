// Soft sounds made in the browser, so there are no sound files to load. Off until someone turns them on.
class Sound {
  on = $state(false);
  #audio;
  #noise; // one second of hiss, shaped into breath, puffs and cuts
  #breath;

  // Browsers only allow sound after a tap, so this has to run from the button itself
  toggle() {
    this.on = !this.on;
    if (this.on) this.#wake();
    else this.breathe(false);
  }

  #wake() {
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    if (!this.#audio) {
      this.#audio = new Context();
      this.#noise = this.#audio.createBuffer(1, this.#audio.sampleRate, this.#audio.sampleRate);
      const samples = this.#noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    // Phones pause it when the page goes to the background
    if (this.#audio.state !== 'running') this.#audio.resume().catch(() => {});
  }

  #ready() {
    if (!this.on || !this.#audio) return false;
    this.#wake();
    return true;
  }

  // Hiss through a filter, into a volume that starts at zero
  #hiss(type, frequency) {
    const source = this.#audio.createBufferSource();
    source.buffer = this.#noise;
    source.loop = true;
    const filter = this.#audio.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    const volume = this.#audio.createGain();
    volume.gain.value = 0;
    source.connect(filter).connect(volume).connect(this.#audio.destination);
    source.start();
    return { source, filter, volume };
  }

  // Up quickly, then away
  #fade(volume, loudest, start, length) {
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(loudest, start + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  }

  #note(frequency, loudest, start, length) {
    const source = this.#audio.createOscillator();
    source.frequency.value = frequency;
    const volume = this.#audio.createGain();
    this.#fade(volume, loudest, start, length);
    source.connect(volume).connect(this.#audio.destination);
    source.start(start);
    source.stop(start + length);
    return source;
  }

  // Lasts for as long as someone is blowing
  breathe(blowing) {
    if (this.#breath && !blowing) {
      const { source, volume } = this.#breath;
      volume.gain.setTargetAtTime(0, this.#audio.currentTime, 0.08);
      source.stop(this.#audio.currentTime + 0.5);
      this.#breath = undefined;
    } else if (blowing && !this.#breath && this.#ready()) {
      this.#breath = this.#hiss('bandpass', 700);
      this.#breath.volume.gain.setTargetAtTime(0.16, this.#audio.currentTime, 0.12);
    }
  }

  candleOut() {
    if (!this.#ready()) return;
    const start = this.#audio.currentTime;
    const { source, volume } = this.#hiss('lowpass', 500);
    this.#fade(volume, 0.3, start, 0.18);
    source.stop(start + 0.2);
  }

  // The knife through the cream, then the plate
  cut() {
    if (!this.#ready()) return;
    const start = this.#audio.currentTime;
    const { source, filter, volume } = this.#hiss('lowpass', 2400);
    filter.frequency.exponentialRampToValueAtTime(300, start + 0.35);
    this.#fade(volume, 0.14, start, 0.4);
    source.stop(start + 0.45);
    this.#note(150, 0.25, start + 0.32, 0.22).frequency.exponentialRampToValueAtTime(70, start + 0.5);
  }

  // A small music box at the end
  finish() {
    if (!this.#ready()) return;
    const start = this.#audio.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => this.#note(note, 0.09, start + i * 0.17, 1.6));
  }
}

export const sound = new Sound();
