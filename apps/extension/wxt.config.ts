import { defineConfig } from 'wxt';

// https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  srcDir: 'src',
  outDir: 'output',
  manifest: {
    name: 'PromptShield — AI Privacy Firewall',
    description:
      'Stops sensitive data from leaking to AI chatbots. 100% local, open source.',
    permissions: ['storage'],
    host_permissions: [
      'https://chatgpt.com/*',
      'https://chat.openai.com/*',
      'https://claude.ai/*',
      'https://gemini.google.com/*',
      'https://www.perplexity.ai/*',
      'https://perplexity.ai/*',
      'https://copilot.microsoft.com/*',
      'https://chat.deepseek.com/*',
    ],
    action: {
      default_title: 'PromptShield',
    },
    options_ui: {
      page: 'options.html',
      open_in_tab: true,
    },
  },
});
