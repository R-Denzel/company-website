import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/gsap';

const BARS = 56;

/**
 * Audio waveform for the call. While listening it shows the real microphone level when the
 * browser shares it (desktop); while speaking it follows the synthesised voice's word
 * boundaries; while thinking a soft wave sweeps across. Decorative: the status text beside it
 * carries the meaning for screen readers.
 */
const Waveform = ({ status, mic, lastWord, interim }) => {
  const canvas = useRef(null);
  const state = useRef({ status, interim, heights: new Array(BARS).fill(0.04), energy: 0, lastInterim: '' });

  useEffect(() => {
    state.current.status = status;
  }, [status]);

  useEffect(() => {
    // Each new piece of recognised speech is a real signal that the caller is talking.
    if (interim && interim !== state.current.lastInterim) state.current.energy = Math.min(1, state.current.energy + 0.55);
    state.current.lastInterim = interim;
  }, [interim]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return undefined;
    const context = element.getContext('2d');
    let frame = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = element.clientWidth;
      height = element.clientHeight;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);

    const gradient = () => {
      const fill = context.createLinearGradient(0, 0, width, 0);
      fill.addColorStop(0, 'rgba(21, 37, 183, 0.9)');
      fill.addColorStop(0.35, '#3799F9');
      fill.addColorStop(0.5, '#D1E7FB');
      fill.addColorStop(0.65, '#3799F9');
      fill.addColorStop(1, 'rgba(21, 37, 183, 0.9)');
      return fill;
    };

    const targetHeights = (time) => {
      const current = state.current;
      const targets = new Array(BARS);
      const centre = (BARS - 1) / 2;
      // Bars near the middle move most, like a voice print.
      const shape = (index) => 0.35 + 0.65 * Math.cos(((index - centre) / centre) * (Math.PI / 2)) ** 1.5;

      if (current.status === 'listening' && mic.current) {
        const bands = mic.current.bands(BARS / 2);
        for (let index = 0; index < BARS; index += 1) {
          const band = bands[Math.abs(Math.round(index - centre)) % bands.length] || 0;
          targets[index] = 0.05 + band * 0.95 * shape(index);
        }
        return targets;
      }

      if (current.status === 'listening') {
        current.energy *= 0.94;
        for (let index = 0; index < BARS; index += 1) {
          const ripple = 0.5 + 0.5 * Math.sin(time * 0.006 + index * 0.45);
          targets[index] = 0.06 + (0.05 + current.energy * 0.6) * ripple * shape(index);
        }
        return targets;
      }

      if (current.status === 'speaking') {
        const sinceWord = performance.now() - (lastWord.current || 0);
        const speechEnergy = lastWord.current && sinceWord < 900 ? Math.max(0.35, 1 - sinceWord / 900) : 0.55;
        for (let index = 0; index < BARS; index += 1) {
          const voice = 0.5 + 0.25 * Math.sin(time * 0.011 + index * 0.9) + 0.25 * Math.sin(time * 0.017 - index * 0.37);
          targets[index] = 0.06 + speechEnergy * voice * 0.85 * shape(index);
        }
        return targets;
      }

      if (current.status === 'thinking' || current.status === 'connecting') {
        const head = ((time * 0.04) % (BARS + 16)) - 8;
        for (let index = 0; index < BARS; index += 1) {
          const distance = Math.abs(index - head);
          targets[index] = 0.05 + Math.max(0, 1 - distance / 7) * 0.32;
        }
        return targets;
      }

      for (let index = 0; index < BARS; index += 1) {
        targets[index] = 0.04 + 0.025 * (0.5 + 0.5 * Math.sin(time * 0.0015 + index * 0.3));
      }
      return targets;
    };

    const draw = (time) => {
      const current = state.current;
      const targets = targetHeights(time);
      context.clearRect(0, 0, width, height);
      context.fillStyle = gradient();
      const gap = width / BARS;
      const barWidth = Math.max(2, gap * 0.42);
      for (let index = 0; index < BARS; index += 1) {
        current.heights[index] += (targets[index] - current.heights[index]) * 0.22;
        const barHeight = Math.max(3, current.heights[index] * height * 0.92);
        const x = index * gap + (gap - barWidth) / 2;
        const y = (height - barHeight) / 2;
        context.beginPath();
        context.roundRect(x, y, barWidth, barHeight, barWidth / 2);
        context.fill();
      }
    };

    if (prefersReducedMotion()) {
      // One still frame per state change: no continuous movement.
      state.current.heights = targetHeights(0);
      draw(0);
      const still = setInterval(() => {
        state.current.heights = targetHeights(0);
        draw(0);
      }, 500);
      return () => {
        clearInterval(still);
        observer.disconnect();
      };
    }

    const loop = (time) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [mic, lastWord]);

  return <canvas ref={canvas} aria-hidden="true" className="block h-full w-full" />;
};

export default Waveform;
