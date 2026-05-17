import { perplexityAdapter } from '../content/adapters/perplexity';
import { makeContentMain } from '../content/bootstrap';

export default defineContentScript({
  matches: ['https://www.perplexity.ai/*', 'https://perplexity.ai/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main: makeContentMain(perplexityAdapter),
});
