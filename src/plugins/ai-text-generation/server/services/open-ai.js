'use strict';

module.exports = ({ strapi }) => ({
  async generateText({ prompt, wordCount, maxTokens }) {
    const apiKey = strapi.plugin('ai-text-generation').config('apiKey');
    const model = strapi.plugin('ai-text-generation').config('model', 'gpt-4.1-mini');

    if (!apiKey) {
      const error = new Error(
        'OpenAI API key is not configured. Set OPENAI_API_KEY or OPEN_AI_API_TOKEN in .env.'
      );
      error.status = 500;
      throw error;
    }

    const parsedWordCount = Number(wordCount);
    const targetWordCount = Number.isFinite(parsedWordCount) && parsedWordCount > 0
      ? parsedWordCount
      : 250;

    const parsedMaxTokens = Number(maxTokens);
    const maxOutputTokens = Number.isFinite(parsedMaxTokens) && parsedMaxTokens > 0
      ? parsedMaxTokens
      : Math.min(Math.max(Math.ceil(targetWordCount * 1.6), 150), 4000);

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_output_tokens: maxOutputTokens,
        input: [
          {
            role: 'system',
            content: [
              {
                type: 'input_text',
                text: `You generate ready-to-paste CMS copy. Return plain text only with no markdown, no quotation marks, and no commentary. Aim for approximately ${targetWordCount} words unless the prompt explicitly asks for a different length.`,
              },
            ],
          },
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: prompt,
              },
            ],
          },
        ],
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(payload?.error?.message || 'OpenAI request failed.');
      error.status = response.status;
      throw error;
    }

    const text = extractGeneratedText(payload);

    if (!text) {
      const error = new Error('OpenAI returned an empty response.');
      error.status = 502;
      throw error;
    }

    return {
      text,
      model,
      usage: payload.usage || null,
    };
  }
});

const extractGeneratedText = (payload) => {
  if (typeof payload?.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  if (!Array.isArray(payload?.output)) {
    return '';
  }

  return payload.output
    .flatMap((item) => (Array.isArray(item?.content) ? item.content : []))
    .filter((item) => item?.type === 'output_text' && typeof item?.text === 'string')
    .map((item) => item.text.trim())
    .filter(Boolean)
    .join('\n\n')
    .trim();
};
