import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { JsonForms } from '@jsonforms/react';
import type { JsonSchema, UISchemaElement } from '@jsonforms/core';
import { isuRenderers, isuCells } from './index.js';

export default {
  title: 'React/JSON Forms/BasicForm'
};

const renderReact = (node: React.ReactElement): HTMLElement => {
  const container = document.createElement('div');
  const root = ReactDOM.createRoot(container);
  root.render(node);
  return container;
};

const schema: JsonSchema = {
  type: 'object',
  properties: {
    name: {
      type: 'string'
    },
    bio: {
      type: 'string'
    },
    country: {
      type: 'string',
      enum: ['tr', 'de', 'us']
    },
    languages: {
      type: 'array',
      items: {
        type: 'string',
        enum: ['tr', 'en', 'de']
      },
      uniqueItems: true
    },
    rating: {
      type: 'number'
    },
    birthDate: {
      type: 'string',
      format: 'date'
    }
  },
  required: ['name', 'country']
};

const uischema: UISchemaElement = {
  type: 'Group',
  label: 'Profile',
  elements: [
    {
      type: 'Control',
      scope: '#/properties/name'
    },
    {
      type: 'Control',
      scope: '#/properties/bio',
      options: {
        multi: true
      }
    },
    {
      type: 'Control',
      scope: '#/properties/country'
    },
    {
      type: 'Control',
      scope: '#/properties/languages',
      options: {
        multi: true
      }
    },
    {
      type: 'Control',
      scope: '#/properties/rating',
      options: {
        format: 'rating'
      }
    },
    {
      type: 'Control',
      scope: '#/properties/birthDate',
      options: {
        format: 'date'
      }
    }
  ]
};

export const BasicJsonForms = () => {
  const [data, setData] = useState<Record<string, unknown>>({});
  return renderReact(
    <div data-theme="light" className="isu-container">
      <JsonForms
        schema={schema}
        uischema={uischema}
        data={data}
        renderers={isuRenderers}
        cells={isuCells}
        onChange={({ data: next }) => setData(next as Record<string, unknown>)}
      />
    </div>
  );
};

