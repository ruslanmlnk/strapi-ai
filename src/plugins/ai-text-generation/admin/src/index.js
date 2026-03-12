import { prefixPluginTranslations } from '@strapi/helper-plugin';
import pluginPkg from '../../package.json';
import pluginId from './pluginId';
import EditViewAiPanel from './components/EditViewAiPanel';
import PluginIcon from './components/PluginIcon';


const name = pluginPkg.strapi.name;

export default { 
  register(app) {
    app.customFields.register({
      name: "text-ai",
      pluginId,
      type: "text", 
      intlLabel: {
        id: "ai-text-generation.text-ai.label",
        defaultMessage: "Text AI",
      },
      intlDescription: {
        id: "ai-text-generation.text-ai.description",
        defaultMessage: "Let AI do your writing!",
      },
      icon: PluginIcon, // don't forget to create/import your icon component 
      components: {
        Input: async () => import(/* webpackChunkName: "input-component" */ "./components/Input"),
      },
      options: {
        base: [
          /*
            Declare settings to be added to the "Base settings" section
            of the field in the Content-Type Builder
          */
          {
            sectionTitle: { 
              id: 'ai-text-generation.text-ai.length',
              defaultMessage: 'Text Length',
            },
            items: [ // Add settings items to the section
              {
                
                intlLabel: {
                  id: 'ai-text-generation.text-ai.length.label',
                  defaultMessage: 'Select the length of your text',
                },
                name: 'options.length',
                type: 'select',
                defaultValue: '250',
                options: [ 
                  {
                    key: '250 words',
                    value: '250',
                    metadatas: {
                      intlLabel: {
                        id: 'ai-text-generation.text-ai.length.250',
                        defaultMessage: '250 words',
                      },
                    },
                  },
                  {
                    key: '500 words',
                    value: '500',
                    metadatas: {
                      intlLabel: {
                        id: 'ai-text-generation.text-ai.length.500',
                        defaultMessage: '500 words',
                      },
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    });
  },

  bootstrap(app) {
    app.injectContentManagerComponent('editView', 'right-links', {
      name: 'ai-text-generation-edit-view-panel',
      Component: EditViewAiPanel,
    });
  },
  async registerTrads({ locales }) {
    const importedTrads = await Promise.all(
      locales.map((locale) => {
        return import(
          /* webpackChunkName: "translation-[request]" */ `./translations/${locale}.json`
        )
          .then(({ default: data }) => {
            return {
              data: prefixPluginTranslations(data, pluginId),
              locale,
            };
          })
          .catch(() => {
            return {
              data: {},
              locale,
            };
          });
      })
    );

    return Promise.resolve(importedTrads);
  },
};
