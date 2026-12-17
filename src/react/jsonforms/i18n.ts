import type { JsonFormsI18nState, Translator } from '@jsonforms/core';

export type IsuJsonFormsLocale = 'tr' | 'en';

type ErrorMessage = (params: Record<string, unknown>) => string;

const FORMAT_LABELS: Record<IsuJsonFormsLocale, Record<string, string>> = {
  tr: { email: 'e-posta adresi', date: 'tarih', 'date-time': 'tarih ve saat', time: 'saat', uri: 'adres (URL)' },
  en: { email: 'email address', date: 'date', 'date-time': 'date and time', time: 'time', uri: 'URL' },
};

const ERROR_MESSAGES: Record<IsuJsonFormsLocale, Record<string, ErrorMessage>> = {
  tr: {
    required: () => 'Bu alan zorunludur.',
    minLength: ({ limit }) => `En az ${limit} karakter girin.`,
    maxLength: ({ limit }) => `En fazla ${limit} karakter girin.`,
    minimum: ({ limit }) => `En az ${limit} olmalıdır.`,
    maximum: ({ limit }) => `En fazla ${limit} olmalıdır.`,
    exclusiveMinimum: ({ limit }) => `${limit} değerinden büyük olmalıdır.`,
    exclusiveMaximum: ({ limit }) => `${limit} değerinden küçük olmalıdır.`,
    multipleOf: ({ multipleOf }) => `${multipleOf} değerinin katı olmalıdır.`,
    pattern: () => 'Geçerli bir biçim girin.',
    format: ({ format }) => `Geçerli bir ${FORMAT_LABELS.tr[String(format)] ?? 'değer'} girin.`,
    type: () => 'Geçerli bir değer girin.',
    enum: () => 'Listeden bir seçenek seçin.',
    const: () => 'Geçerli bir değer girin.',
    minItems: ({ limit }) => `En az ${limit} seçim yapın.`,
    maxItems: ({ limit }) => `En fazla ${limit} seçim yapın.`,
    uniqueItems: () => 'Her seçenek yalnızca bir kez seçilebilir.',
  },
  en: {
    required: () => 'This field is required.',
    minLength: ({ limit }) => `Enter at least ${limit} characters.`,
    maxLength: ({ limit }) => `Enter at most ${limit} characters.`,
    minimum: ({ limit }) => `Must be at least ${limit}.`,
    maximum: ({ limit }) => `Must be at most ${limit}.`,
    exclusiveMinimum: ({ limit }) => `Must be greater than ${limit}.`,
    exclusiveMaximum: ({ limit }) => `Must be less than ${limit}.`,
    multipleOf: ({ multipleOf }) => `Must be a multiple of ${multipleOf}.`,
    pattern: () => 'Enter a value in the expected format.',
    format: ({ format }) => `Enter a valid ${FORMAT_LABELS.en[String(format)] ?? 'value'}.`,
    type: () => 'Enter a valid value.',
    enum: () => 'Choose an option from the list.',
    const: () => 'Enter a valid value.',
    minItems: ({ limit }) => `Select at least ${limit}.`,
    maxItems: ({ limit }) => `Select at most ${limit}.`,
    uniqueItems: () => 'Each option can be selected only once.',
  },
};

const FALLBACK_ERROR: Record<IsuJsonFormsLocale, string> = {
  tr: 'Geçersiz değer.',
  en: 'Invalid value.',
};

export interface IsuJsonFormsI18nOptions {
  /** Language of the validation messages. Default `'tr'`. */
  readonly locale?: IsuJsonFormsLocale;
  /**
   * Your own translator (labels, descriptions, specific errors). It is asked
   * first; the ISU messages are used where it returns `undefined`.
   */
  readonly translate?: Translator;
}

/**
 * Validation messages for `<JsonForms i18n={...}>` in Turkish or English,
 * instead of Ajv's English defaults ("is a required property").
 *
 * ```tsx
 * <JsonForms i18n={createIsuJsonFormsI18n({ locale: 'tr' })} ... />
 * ```
 *
 * Per-field texts still win: an `error.<keyword>` key under the field's i18n
 * prefix, answered by your `translate`, replaces the generic message.
 */
export function createIsuJsonFormsI18n({
  locale = 'tr',
  translate,
}: IsuJsonFormsI18nOptions = {}): JsonFormsI18nState {
  const messages = ERROR_MESSAGES[locale] ?? ERROR_MESSAGES.tr;
  const isuTranslate = ((id: string, defaultMessage?: string, values?: { error?: { params?: object } }) => {
    const own = translate ? translate(id, undefined, values) : undefined;
    if (own !== undefined) {
      return own;
    }
    // JSON Forms asks for "error.<keyword>" for every validation error.
    if (id.startsWith('error.') && values?.error) {
      const keyword = id.slice('error.'.length);
      const message = messages[keyword];
      return message
        ? message((values.error.params ?? {}) as Record<string, unknown>)
        : FALLBACK_ERROR[locale] ?? FALLBACK_ERROR.tr;
    }
    return defaultMessage;
  }) as Translator;
  return { locale, translate: isuTranslate };
}
