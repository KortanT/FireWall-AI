import { privateKeyDetector } from './crypto/privatekey';
import { creditCardDetector } from './pii/creditcard';
import { emailDetector } from './pii/email';
import { ibanDetector } from './pii/iban';
import { phoneDetector } from './pii/phone';
import { ssnDetector } from './pii/ssn';
import { tcKimlikDetector } from './pii/tckn';
import { anthropicKeyDetector } from './secrets/anthropic';
import { awsAccessKeyDetector } from './secrets/aws';
import { githubTokenDetector } from './secrets/github';
import { googleApiKeyDetector } from './secrets/google';
import { jwtDetector } from './secrets/jwt';
import { openaiKeyDetector } from './secrets/openai';
import { slackTokenDetector } from './secrets/slack';
import { stripeKeyDetector } from './secrets/stripe';
import type { Detector } from './types';

/**
 * Single source of truth for all detectors shipped with PromptShield.
 * Order matters slightly: higher-precision detectors come first so that
 * stable, lower-precision ones (phone, email) don't shadow them.
 */
export const allDetectors: readonly Detector[] = Object.freeze([
  // ---- Secrets (high precision, prefix-anchored) ----
  openaiKeyDetector,
  anthropicKeyDetector,
  githubTokenDetector,
  awsAccessKeyDetector,
  stripeKeyDetector,
  googleApiKeyDetector,
  slackTokenDetector,
  jwtDetector,

  // ---- Crypto material ----
  privateKeyDetector,

  // ---- PII (checksum-validated where possible) ----
  creditCardDetector,
  ibanDetector,
  tcKimlikDetector,
  ssnDetector,
  emailDetector,
  phoneDetector,
]);
