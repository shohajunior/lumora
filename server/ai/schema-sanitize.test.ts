import { expect, test } from 'vitest'
import { sanitizeSchemaForClaude } from './schema-sanitize'

test('strips length, range and item-count keywords that structured outputs reject', () => {
  const out = sanitizeSchemaForClaude({
    type: 'object',
    properties: {
      title: { type: 'string', minLength: 1, maxLength: 120 },
      score: { type: 'integer', minimum: 0, maximum: 100 },
      tags: { type: 'array', items: { type: 'string', maxLength: 40 }, maxItems: 5 },
      when: { anyOf: [{ type: 'string', maxLength: 10 }, { type: 'null' }] },
    },
    required: ['title'],
    additionalProperties: false,
    $schema: 'http://json-schema.org/draft-07/schema#',
  })
  expect(out).toEqual({
    type: 'object',
    properties: {
      title: { type: 'string' },
      score: { type: 'integer' },
      tags: { type: 'array', items: { type: 'string' } },
      when: { anyOf: [{ type: 'string' }, { type: 'null' }] },
    },
    required: ['title'],
    additionalProperties: false,
  })
})

test('a property that happens to be named like a keyword is kept', () => {
  const out = sanitizeSchemaForClaude({ type: 'object', properties: { maxLength: { type: 'number', minimum: 1 } } })
  expect(out).toEqual({ type: 'object', properties: { maxLength: { type: 'number' } } })
})
