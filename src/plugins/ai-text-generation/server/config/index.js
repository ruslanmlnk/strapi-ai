'use strict';

module.exports = {
  default: ({ env }) => ({
    apiKey: env('OPENAI_API_KEY', env('OPEN_AI_API_TOKEN', '')),
    model: env('OPENAI_MODEL', 'gpt-4.1-mini'),
  }),
  validator(config) {
    if (config.apiKey && typeof config.apiKey !== 'string') {
      throw new Error('ai-text-generation config apiKey must be a string');
    }

    if (config.model && typeof config.model !== 'string') {
      throw new Error('ai-text-generation config model must be a string');
    }
  },
};
