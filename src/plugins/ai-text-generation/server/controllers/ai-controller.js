'use strict';

module.exports = ({ strapi }) => ({
  async generate(ctx) {
    const prompt = ctx.request.body?.prompt?.trim();

    if (!prompt) {
      return ctx.badRequest('Prompt is required.');
    }

    try {
      ctx.body = await strapi.plugin('ai-text-generation').service('openAi').generateText({
        prompt,
        wordCount: ctx.request.body?.wordCount,
        maxTokens: ctx.request.body?.max_tokens,
      });
    } catch (error) {
      strapi.log.error('ai-text-generation: failed to generate text', error);
      ctx.status = error.status || 500;
      ctx.body = {
        error: {
          message: error.message || 'Failed to generate text.',
        },
      };
    }
  },
});
