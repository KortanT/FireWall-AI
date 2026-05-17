import { ethereumPrivateKeyDetector } from './crypto/ethereum-key';
import { privateKeyDetector } from './crypto/privatekey';
import { aadhaarDetector } from './pii/aadhaar';
import { codiceFiscaleDetector } from './pii/codice-fiscale';
import { cpfDetector } from './pii/cpf';
import { creditCardDetector } from './pii/creditcard';
import { dniDetector } from './pii/dni';
import { emailDetector } from './pii/email';
import { ibanDetector } from './pii/iban';
import { ninoDetector } from './pii/nino';
import { nirDetector } from './pii/nir';
import { phoneDetector } from './pii/phone';
import { sinDetector } from './pii/sin';
import { ssnDetector } from './pii/ssn';
import { steuerIdDetector } from './pii/steuer-id';
import { tcKimlikDetector } from './pii/tckn';
import { tfnDetector } from './pii/tfn';
import { anthropicKeyDetector } from './secrets/anthropic';
import { awsAccessKeyDetector } from './secrets/aws';
import { datadogDetector } from './secrets/datadog';
import { digitalOceanDetector } from './secrets/digitalocean';
import { githubTokenDetector } from './secrets/github';
import { googleApiKeyDetector } from './secrets/google';
import { jwtDetector } from './secrets/jwt';
import { npmTokenDetector } from './secrets/npm';
import { openaiKeyDetector } from './secrets/openai';
import { pypiTokenDetector } from './secrets/pypi';
import { sendgridDetector } from './secrets/sendgrid';
import { slackTokenDetector } from './secrets/slack';
import { stripeKeyDetector } from './secrets/stripe';
import { twilioDetector } from './secrets/twilio';
import type { Detector } from './types';

/**
 * Single source of truth for all detectors shipped with PromptShield.
 * Order matters slightly: higher-precision detectors come first so that
 * stable, lower-precision ones (phone, email) don't shadow them.
 */
export const allDetectors: readonly Detector[] = Object.freeze([
  // ---- Secrets (prefix-anchored, high precision) ----
  openaiKeyDetector,
  anthropicKeyDetector,
  githubTokenDetector,
  awsAccessKeyDetector,
  stripeKeyDetector,
  googleApiKeyDetector,
  slackTokenDetector,
  twilioDetector,
  sendgridDetector,
  digitalOceanDetector,
  npmTokenDetector,
  pypiTokenDetector,
  datadogDetector,
  jwtDetector,

  // ---- Crypto material ----
  privateKeyDetector,
  ethereumPrivateKeyDetector,

  // ---- PII: universal (checksum-validated) ----
  creditCardDetector,
  ibanDetector,
  emailDetector,
  phoneDetector,

  // ---- PII: national IDs (one per country, checksum-validated) ----
  tcKimlikDetector, // Turkey
  ssnDetector, // United States
  cpfDetector, // Brazil
  nirDetector, // France
  ninoDetector, // United Kingdom
  dniDetector, // Spain
  codiceFiscaleDetector, // Italy
  steuerIdDetector, // Germany
  aadhaarDetector, // India
  sinDetector, // Canada
  tfnDetector, // Australia
]);
