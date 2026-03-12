import React, { useMemo, useState } from 'react';
import {
  auth,
  useCMEditViewDataManager,
  useNotification,
} from '@strapi/helper-plugin';
import {
  Box,
  Button,
  Divider,
  Flex,
  Option,
  Select,
  Stack,
  Textarea,
  Typography,
} from '@strapi/design-system';
import get from 'lodash/get';
import { useIntl } from 'react-intl';

const SUPPORTED_FIELD_TYPES = ['string', 'text', 'richtext'];

const EditViewAiPanel = () => {
  const { formatMessage } = useIntl();
  const toggleNotification = useNotification();
  const { layout, onChange } = useCMEditViewDataManager();
  const [prompt, setPrompt] = useState('');
  const [targetField, setTargetField] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const availableFields = useMemo(() => {
    const rows = get(layout, ['layouts', 'edit'], []);
    const attributes = get(layout, ['attributes'], {});
    const metadatas = get(layout, ['metadatas'], {});

    const names = rows.reduce((acc, row) => {
      row.forEach((item) => {
        if (!acc.includes(item.name)) {
          acc.push(item.name);
        }
      });

      return acc;
    }, []);

    return names
      .map((name) => {
        const attribute = attributes[name];

        if (!attribute || !SUPPORTED_FIELD_TYPES.includes(attribute.type)) {
          return null;
        }

        return {
          name,
          type: attribute.type,
          label: get(metadatas, [name, 'edit', 'label'], name),
        };
      })
      .filter(Boolean);
  }, [layout]);

  const selectedField = useMemo(() => {
    return availableFields.find((field) => field.name === targetField) || null;
  }, [availableFields, targetField]);

  const generateText = async () => {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      setError(
        formatMessage({
          id: 'ai-text-generation.panel.prompt.required',
          defaultMessage: 'Prompt is required.',
        })
      );

      return;
    }

    if (!selectedField) {
      setError(
        formatMessage({
          id: 'ai-text-generation.panel.field.required',
          defaultMessage: 'Choose a target field first.',
        })
      );

      return;
    }

    try {
      setError('');
      setIsLoading(true);

      const response = await fetch('/ai-text-generation/generate-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.getToken()}`,
        },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          wordCount: 250,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error?.message || `Request failed with status ${response.status}`);
      }

      onChange({
        target: {
          name: selectedField.name,
          value: result.text || '',
          type: selectedField.type,
        },
      });

      toggleNotification({
        type: 'success',
        message: {
          id: 'ai-text-generation.panel.success',
          defaultMessage: 'Generated text was inserted into the selected field.',
        },
      });
    } catch (err) {
      const message =
        err?.message ||
        formatMessage({
          id: 'ai-text-generation.panel.error',
          defaultMessage: 'Failed to generate text.',
        });

      setError(message);
      toggleNotification({
        type: 'warning',
        message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (availableFields.length === 0) {
    return null;
  }

  return (
    <Box
      as="section"
      background="neutral0"
      borderColor="neutral150"
      hasRadius
      paddingBottom={4}
      paddingLeft={4}
      paddingRight={4}
      paddingTop={4}
      shadow="tableShadow"
    >
      <Flex direction="column" alignItems="stretch" gap={4}>
        <Flex direction="column" alignItems="stretch" gap={2}>
          <Typography variant="sigma" textColor="neutral600">
            {formatMessage({
              id: 'ai-text-generation.panel.title',
              defaultMessage: 'AI text generator',
            })}
          </Typography>
          <Divider />
        </Flex>

        <Stack spacing={3}>
          <Textarea
            label={formatMessage({
              id: 'ai-text-generation.panel.prompt.label',
              defaultMessage: 'Prompt',
            })}
            name="ai-text-generation-prompt"
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={formatMessage({
              id: 'ai-text-generation.panel.prompt.placeholder',
              defaultMessage: 'Describe what text should be generated',
            })}
            value={prompt}
          />

          <Select
            id="ai-text-generation-target-field"
            label={formatMessage({
              id: 'ai-text-generation.panel.target.label',
              defaultMessage: 'Insert into field',
            })}
            name="ai-text-generation-target-field"
            onChange={setTargetField}
            placeholder={formatMessage({
              id: 'ai-text-generation.panel.target.placeholder',
              defaultMessage: 'Select a field',
            })}
            value={targetField}
          >
            {availableFields.map((field) => (
              <Option key={field.name} value={field.name}>
                {field.label}
              </Option>
            ))}
          </Select>

          <Button
            disabled={isLoading || !prompt.trim() || !targetField}
            loading={isLoading}
            onClick={generateText}
            size="S"
          >
            {formatMessage({
              id: 'ai-text-generation.panel.generate',
              defaultMessage: 'Generate',
            })}
          </Button>

          {error ? (
            <Typography textColor="danger600" variant="pi">
              {error}
            </Typography>
          ) : null}
        </Stack>
      </Flex>
    </Box>
  );
};

export default EditViewAiPanel;
