'use strict';

module.exports = ({ strapi }) => {
  strapi.customFields.register({
    name: 'text-ai',
    plugin: 'ai-text-generation',
    type: 'text',
    inputSize: {
      default: 12,
      isResizable: true,
    },
  });
};
