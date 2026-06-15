// ============================================================
// Typooo — Web Audio API Sound Synthesizer
// ============================================================

class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private ambientNode: AudioNode | { disconnect: () => void } | null = null;
  private volumeNode: GainNode | null = null;
  private soundEnabled: boolean = true;
  private ambientEnabled: boolean = false;
  private currentAmbient: 'rain' | 'cafe' | 'lofi' | 'none' = 'none';

  init() {
    if (this.ctx) return;
    const AudioContextClass =
      window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    this.ctx = new AudioContextClass();
    this.volumeNode = this.ctx.createGain();
    this.volumeNode.gain.setValueAtTime(0.1, this.ctx.currentTime); // default low volume
    this.volumeNode.connect(this.ctx.destination);
  }

  setVolume(vol: number) {
    this.init();
    if (this.volumeNode && this.ctx) {
      this.volumeNode.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  }

  setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  playKeyClick(correct: boolean) {
    this.init();
    if (!this.ctx || !this.soundEnabled || !this.volumeNode) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;

    if (correct) {
      // Correct click: Click transient + high-frequency noise
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(1000, t);
      osc1.frequency.exponentialRampToValueAtTime(150, t + 0.03);

      gain1.gain.setValueAtTime(0.8, t);
      gain1.gain.exponentialRampToValueAtTime(0.01, t + 0.03);

      osc1.connect(gain1);
      gain1.connect(this.volumeNode);

      osc1.start(t);
      osc1.stop(t + 0.04);

      // Noise click (for mechanical feel)
      const noiseBuffer = this.ctx.createBuffer(
        1,
        this.ctx.sampleRate * 0.02,
        this.ctx.sampleRate
      );
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBuffer.length; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(8000, t);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.15, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.volumeNode);

      noise.start(t);
      noise.stop(t + 0.02);
    } else {
      // Incorrect click: Lower-pitched buzzer buzz
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.linearRampToValueAtTime(80, t + 0.15);

      gain.gain.setValueAtTime(0.6, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);

      osc.connect(gain);
      gain.connect(this.volumeNode);

      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  playComplete() {
    this.init();
    if (!this.ctx || !this.soundEnabled || !this.volumeNode) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;

    // C Major Arpeggio Sweep
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + index * 0.08);

      gain.gain.setValueAtTime(0, t + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.3, t + index * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + index * 0.08 + 0.3);

      osc.connect(gain);
      gain.connect(this.volumeNode!);

      osc.start(t + index * 0.08);
      osc.stop(t + index * 0.08 + 0.4);
    });
  }

  startAmbient(type: 'rain' | 'cafe' | 'lofi' | 'none') {
    this.init();
    if (!this.ctx || !this.volumeNode) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.stopAmbient();
    this.currentAmbient = type;
    if (type === 'none' || !this.ambientEnabled) return;

    const t = this.ctx.currentTime;

    if (type === 'rain') {
      // brown-ish modulated noise
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(
        1,
        bufferSize,
        this.ctx.sampleRate
      );
      const data = buffer.getChannelData(0);

      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(400, t);
      filter.Q.setValueAtTime(0.5, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2, t);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.volumeNode);

      source.start(0);
      this.ambientNode = source;
    } else if (type === 'lofi') {
      // low ambient sine chord + vinyl crackle
      const frequencies = [65.41, 98.0, 130.81];
      const oscillators: OscillatorNode[] = [];
      const droneGain = this.ctx.createGain();
      droneGain.gain.setValueAtTime(0.08, t);

      frequencies.forEach((freq) => {
        const osc = this.ctx!.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.connect(droneGain);
        osc.start(0);
        oscillators.push(osc);
      });

      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.2, t);

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(20, t);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(200, t);

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      droneGain.disconnect();
      droneGain.connect(filter);
      filter.connect(this.volumeNode);
      lfo.start(0);

      // vinyl crackles
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(
        1,
        bufferSize,
        this.ctx.sampleRate
      );
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const r = Math.random();
        data[i] = r > 0.999 ? Math.random() * 2 - 1 : 0;
      }

      const crackleSource = this.ctx.createBufferSource();
      crackleSource.buffer = buffer;
      crackleSource.loop = true;

      const crackleFilter = this.ctx.createBiquadFilter();
      crackleFilter.type = 'highpass';
      crackleFilter.frequency.setValueAtTime(1000, t);

      const crackleGain = this.ctx.createGain();
      crackleGain.gain.setValueAtTime(0.05, t);

      crackleSource.connect(crackleFilter);
      crackleFilter.connect(crackleGain);
      crackleGain.connect(this.volumeNode);
      crackleSource.start(0);

      this.ambientNode = {
        disconnect: () => {
          oscillators.forEach((o) => o.stop());
          lfo.stop();
          crackleSource.stop();
        },
      };
    } else if (type === 'cafe') {
      // low filter cafe hum + random transient fork/mug clicks
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(
        1,
        bufferSize,
        this.ctx.sampleRate
      );
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.05 * white) / 1.05;
        lastOut = data[i];
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.12, t);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.volumeNode);
      noise.start(0);

      const clickInterval = setInterval(() => {
        if (
          !this.ctx ||
          !this.ambientEnabled ||
          this.currentAmbient !== 'cafe'
        )
          return;
        const clickTime = this.ctx.currentTime;
        const clickOsc = this.ctx.createOscillator();
        const clickGain = this.ctx.createGain();
        clickOsc.type = 'sine';
        clickOsc.frequency.setValueAtTime(
          2000 + Math.random() * 1000,
          clickTime
        );
        clickGain.gain.setValueAtTime(0, clickTime);
        clickGain.gain.linearRampToValueAtTime(0.02, clickTime + 0.002);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, clickTime + 0.08);
        clickOsc.connect(clickGain);
        clickGain.connect(this.volumeNode!);
        clickOsc.start(clickTime);
        clickOsc.stop(clickTime + 0.1);
      }, 3000);

      this.ambientNode = {
        disconnect: () => {
          noise.stop();
          clearInterval(clickInterval);
        },
      };
    }
  }

  stopAmbient() {
    if (this.ambientNode) {
      try {
        this.ambientNode.disconnect();
      } catch {}
      this.ambientNode = null;
    }
  }

  setAmbientEnabled(enabled: boolean) {
    this.ambientEnabled = enabled;
    this.startAmbient(this.currentAmbient);
  }
}

export const audioSynthesizer =
  typeof window !== 'undefined' ? new AudioSynthesizer() : null;
