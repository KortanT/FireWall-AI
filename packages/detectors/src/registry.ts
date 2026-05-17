import { openaiKeyDetector } from './secrets/openai';
import type { Detector } from './types';

/**
 * Single source of truth for all detectors shipped with PromptShield.
 * New detectors must be added here to be reachable from `scanText`.
 */
export const allDetectors: readonly Detector[] = Object.freeze([openaiKeyDetector]);
