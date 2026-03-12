import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import { TextInput } from '@strapi/design-system/TextInput';
import { Stack } from '@strapi/design-system/Stack';
import { Button } from '@strapi/design-system/Button';
import { Flex, Textarea, Typography } from '@strapi/design-system';
import { auth } from '@strapi/helper-plugin';


export default function Index({
  name,
  error,
  description,
  onChange,
  value,
  intlLabel,
  attribute,
}) {
  const { formatMessage } = useIntl();
  const [prompt, setPrompt] = useState('');
  const [err, setErr] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const generateText = async () => {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      setErr('Prompt is required.');
      return;
    }

    try {
      setErr('');
      setIsLoading(true);

      const response = await fetch(`/ai-text-generation/generate-text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.getToken()}`
        },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          wordCount: Number(attribute?.options?.length || 250),
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error?.message || `Request failed with status ${response.status}`);
      }

      onChange({
        target: {
          name,
          value: result.text || '',
          type: attribute.type,
        },
      });
    } catch (err) {
      setErr(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const clearGeneratedText = async () => {
    setErr('');
    onChange({ target: { name, value: '', type: attribute.type } });
  };

  return (
    <Stack spacing={1}>
      <TextInput
        placeholder="Please write a prompt for content to generate"
        label="Prompt"
        name="Prompt"
        onChange={(e) => setPrompt(e.target.value)}
        value={prompt}
      />
      <Stack spacing={2}>
        <Textarea
          placeholder="Generated text will appear here"
          name={name}
          label={formatMessage(intlLabel)}
          hint={description}
          error={error}
          value={value || ''}
          onChange={(e) =>
            onChange({
              target: { name, value: e.target.value, type: attribute.type },
            })
          }
        />
        <Flex gap={2}>
          <Button loading={isLoading} disabled={isLoading || !prompt.trim()} onClick={generateText}>
            Generate
          </Button>
          <Button variant="secondary" onClick={clearGeneratedText}>
            Clear
          </Button>
        </Flex>
        {err ? <Typography textColor="danger600">{err}</Typography> : null}
      </Stack>
    </Stack>
  );
}
