// Ortak yardimcilar + temaya ozel ek egriler.
import { clamp, ease as baseEase, esc } from '../shared/js/util.js';
import { rng } from './art.js';

export const ease = {
  ...baseEase,
  inOutSine: (k) => -(Math.cos(Math.PI * k) - 1) / 2,
};
export { clamp, esc, rng };
