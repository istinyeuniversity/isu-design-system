import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { JsonForms } from '@jsonforms/react';
import type { JsonSchema, Translator, UISchemaElement } from '@jsonforms/core';
import { createIsuJsonFormsI18n, isuRenderers, isuCells, isuStringControlTester, type IsuJsonFormsLocale } from './index.js';

// A form with every field type the ISU renderers handle.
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
  i18n: 'profile',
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

// Field labels and option names per language. JSON Forms asks for
// "<property>.label" and "<property>.<enum value>" keys.
const texts: Record<IsuJsonFormsLocale, Record<string, string>> = {
  tr: {
    'profile.label': 'Profil',
    'name.label': 'Ad Soyad',
    'bio.label': 'Hakkında',
    'country.label': 'Ülke',
    'country.tr': 'Türkiye',
    'country.de': 'Almanya',
    'country.us': 'ABD',
    'languages.label': 'Diller',
    'languages.tr': 'Türkçe',
    'languages.en': 'İngilizce',
    'languages.de': 'Almanca',
    'rating.label': 'Memnuniyet',
    'birthDate.label': 'Doğum Tarihi'
  },
  en: {
    'profile.label': 'Profile',
    'name.label': 'Full name',
    'bio.label': 'About',
    'country.label': 'Country',
    'country.tr': 'Türkiye',
    'country.de': 'Germany',
    'country.us': 'USA',
    'languages.label': 'Languages',
    'languages.tr': 'Turkish',
    'languages.en': 'English',
    'languages.de': 'German',
    'rating.label': 'Satisfaction',
    'birthDate.label': 'Date of birth'
  }
};

function BasicJsonFormsDemo({ locale }: { locale: IsuJsonFormsLocale }) {
  const [data, setData] = useState<Record<string, unknown>>({});
  const i18n = useMemo(
    () =>
      createIsuJsonFormsI18n({
        locale,
        translate: ((id: string) => texts[locale][id]) as Translator
      }),
    [locale]
  );
  return (
    <div className="isu-container">
      <JsonForms
        i18n={i18n}
        schema={schema}
        uischema={uischema}
        data={data}
        renderers={isuRenderers}
        cells={isuCells}
        onChange={({ data: next }) => setData(next as Record<string, unknown>)}
      />
    </div>
  );
}


describe('JSON Forms testers', () => {
  it('string tester ranks applicable schema', () => {
    const testerRank = isuStringControlTester(
      { type: 'Control', scope: '#/properties/name' } as any,
      { type: 'string' } as any,
      {} as any
    );
    expect(testerRank).toBeGreaterThan(0);
  });
});


describe('JSON Forms renderer selection', () => {
  it('renders each field type with its ISU control', async () => {
    const { act } = await import('@testing-library/react');
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    await act(async () => {
      root.render(<BasicJsonFormsDemo locale="tr" />);
    });
    const control = (label: string) =>
      Array.from(el.querySelectorAll('.isu-form-group'))
        .find(group => group.querySelector('label')?.textContent?.startsWith(label));

    expect(el.textContent).not.toContain('No applicable renderer');
    expect(control('Ülke')?.querySelector('select')).not.toBeNull();
    expect(control('Diller')?.querySelector('select[multiple]')).not.toBeNull();
    expect(control('Doğum Tarihi')?.querySelector('input[type="date"]')).not.toBeNull();
    expect(control('Ad Soyad')?.querySelector('input[type="text"], input:not([type])')).not.toBeNull();
    expect(control('Memnuniyet')?.querySelectorAll('.isu-rating-star-empty svg')).toHaveLength(5);
    expect(Array.from(control('Ülke')!.querySelectorAll('option')).map(o => o.textContent)).toContain('Almanya');
    expect(control('Ad Soyad')?.textContent).toContain('Bu alan zorunludur.');
    expect(el.textContent).not.toContain('is a required property');
    expect(el.textContent).toContain('Profil');
    await act(async () => root.unmount());
    el.remove();
  });
});

describe('createIsuJsonFormsI18n', () => {
  it('translates validation errors and asks the app translator first', async () => {
    const error = (keyword: string, params: object) => ({ error: { keyword, params } });
    const tr = createIsuJsonFormsI18n().translate!;
    expect(tr('error.required', undefined, error('required', {}))).toBe('Bu alan zorunludur.');
    expect(tr('error.minLength', undefined, error('minLength', { limit: 3 }))).toBe('En az 3 karakter girin.');
    expect(tr('error.format', undefined, error('format', { format: 'email' }))).toBe('Geçerli bir e-posta adresi girin.');
    expect(tr('error.somethingNew', undefined, error('somethingNew', {}))).toBe('Geçersiz değer.');
    expect(tr('name.label', 'Name')).toBe('Name');

    const en = createIsuJsonFormsI18n({ locale: 'en', translate: ((id: string) => (id === 'error.required' ? 'Custom' : undefined)) as any }).translate!;
    expect(en('error.required', undefined, error('required', {}))).toBe('Custom');
    expect(en('error.maxItems', undefined, error('maxItems', { limit: 2 }))).toBe('Select at most 2.');
  });
});
