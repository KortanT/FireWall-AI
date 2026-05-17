import { ethereumPrivateKeyDetector } from './crypto/ethereum-key';
import { privateKeyDetector } from './crypto/privatekey';
import { sshKeyDetector } from './crypto/ssh-key';
import { aadhaarDetector } from './pii/aadhaar';
import { cnIdDetector } from './pii/cn-id';
import { codiceFiscaleDetector } from './pii/codice-fiscale';
import { cpfDetector } from './pii/cpf';
import { creditCardDetector } from './pii/creditcard';
import { dniDetector } from './pii/dni';
import { emailDetector } from './pii/email';
import { hkidDetector } from './pii/hk-hkid';
import { ibanDetector } from './pii/iban';
import { myNumberDetector } from './pii/jp-mynumber';
import { rrnDetector } from './pii/kr-rrn';
import { curpDetector } from './pii/mx-curp';
import { ninoDetector } from './pii/nino';
import { nirDetector } from './pii/nir';
import { bsnDetector } from './pii/nl-bsn';
import { phoneDetector } from './pii/phone';
import { peselDetector } from './pii/pl-pesel';
import { personnummerDetector } from './pii/se-personnummer';
import { sgNricDetector } from './pii/sg-nric';
import { sinDetector } from './pii/sin';
import { ssnDetector } from './pii/ssn';
import { steuerIdDetector } from './pii/steuer-id';
import { tcKimlikDetector } from './pii/tckn';
import { tfnDetector } from './pii/tfn';
import { zaIdDetector } from './pii/za-id';
import { anthropicKeyDetector } from './secrets/anthropic';
import { atlassianTokenDetector } from './secrets/atlassian';
import { awsAccessKeyDetector } from './secrets/aws';
import { datadogDetector } from './secrets/datadog';
import { digitalOceanDetector } from './secrets/digitalocean';
import { discordWebhookDetector } from './secrets/discord-webhook';
import { githubTokenDetector } from './secrets/github';
import { gitlabTokenDetector } from './secrets/gitlab';
import { googleApiKeyDetector } from './secrets/google';
import { jwtDetector } from './secrets/jwt';
import { linearKeyDetector } from './secrets/linear';
import { mailchimpKeyDetector } from './secrets/mailchimp';
import { mailgunKeyDetector } from './secrets/mailgun';
import { notionTokenDetector } from './secrets/notion';
import { npmTokenDetector } from './secrets/npm';
import { openaiKeyDetector } from './secrets/openai';
import { postmanKeyDetector } from './secrets/postman';
import { pypiTokenDetector } from './secrets/pypi';
import { replicateTokenDetector } from './secrets/replicate';
import { sendgridDetector } from './secrets/sendgrid';
import { sentryDsnDetector } from './secrets/sentry-dsn';
import { shopifyTokenDetector } from './secrets/shopify';
import { slackTokenDetector } from './secrets/slack';
import { sourcegraphTokenDetector } from './secrets/sourcegraph';
import { squareTokenDetector } from './secrets/square';
import { stripeKeyDetector } from './secrets/stripe';
import { telegramBotDetector } from './secrets/telegram';
import { twilioDetector } from './secrets/twilio';
import { vaultTokenDetector } from './secrets/vault';
import type { Detector } from './types';

/**
 * Single source of truth for all detectors shipped with PromptShield.
 * Order matters: high-precision (prefix-anchored / checksum-validated)
 * detectors come first so that lower-precision ones (phone, email) don't
 * shadow them in overlapping ranges.
 */
export const allDetectors: readonly Detector[] = Object.freeze([
  // ---- Secrets: AI providers ----
  openaiKeyDetector,
  anthropicKeyDetector,
  googleApiKeyDetector,
  replicateTokenDetector,

  // ---- Secrets: source-control / dev platforms ----
  githubTokenDetector,
  gitlabTokenDetector,
  atlassianTokenDetector,
  linearKeyDetector,
  notionTokenDetector,
  sourcegraphTokenDetector,
  postmanKeyDetector,

  // ---- Secrets: cloud infra / DevOps ----
  awsAccessKeyDetector,
  digitalOceanDetector,
  vaultTokenDetector,
  datadogDetector,
  sentryDsnDetector,
  npmTokenDetector,
  pypiTokenDetector,

  // ---- Secrets: comms / commerce ----
  slackTokenDetector,
  telegramBotDetector,
  discordWebhookDetector,
  sendgridDetector,
  mailgunKeyDetector,
  mailchimpKeyDetector,
  twilioDetector,
  stripeKeyDetector,
  shopifyTokenDetector,
  squareTokenDetector,

  // ---- Secrets: generic ----
  jwtDetector,

  // ---- Crypto material ----
  privateKeyDetector,
  sshKeyDetector,
  ethereumPrivateKeyDetector,

  // ---- PII: universal (checksum-validated) ----
  creditCardDetector,
  ibanDetector,
  emailDetector,
  phoneDetector,

  // ---- PII: national IDs (per country, checksum-validated) ----
  tcKimlikDetector, // TR
  ssnDetector, // US
  cpfDetector, // BR
  nirDetector, // FR
  ninoDetector, // GB
  dniDetector, // ES
  codiceFiscaleDetector, // IT
  steuerIdDetector, // DE
  aadhaarDetector, // IN
  sinDetector, // CA
  tfnDetector, // AU
  cnIdDetector, // CN
  myNumberDetector, // JP
  rrnDetector, // KR
  curpDetector, // MX
  bsnDetector, // NL
  peselDetector, // PL
  personnummerDetector, // SE
  zaIdDetector, // ZA
  sgNricDetector, // SG
  hkidDetector, // HK
]);
