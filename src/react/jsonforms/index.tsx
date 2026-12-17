import React from 'react';
import type {
  ControlProps,
  EnumOption,
  JsonFormsCellRendererRegistryEntry,
  JsonFormsRendererRegistryEntry,
  LayoutProps,
  RankedTester
} from '@jsonforms/core';
import {
  and,
  hasType,
  isDateControl,
  isEnumControl,
  isNumberControl,
  isStringControl,
  optionIs,
  rankWith,
  schemaMatches,
  uiTypeIs
} from '@jsonforms/core';
import {
  withJsonFormsControlProps,
  withJsonFormsEnumProps,
  withJsonFormsLayoutProps,
  withJsonFormsLabelProps,
  withJsonFormsMultiEnumProps,
  JsonFormsDispatch
} from '@jsonforms/react';
import {
  DatePicker,
  FormField,
  Rating,
  Select,
  TextArea,
  TextInput
} from '../components/index.js';
import type { SelectOption } from '../components/select.js';

type StringControlProps = ControlProps;

interface EnumControlProps extends ControlProps {
  readonly options?: EnumOption[];
}

interface MultiEnumControlProps extends ControlProps {
  readonly options?: EnumOption[];
}

type NumberControlProps = ControlProps;

const mapEnumOptions = (options: EnumOption[] | undefined): SelectOption[] =>
  (options ?? []).map(option => ({
    value: String(option.value),
    label: option.label
  }));

const computeAriaDescribedBy = (
  id: string,
  hasDescription: boolean,
  hasError: boolean
): string | undefined => {
  const descriptionId = hasDescription ? `${id}-description` : undefined;
  const errorId = hasError ? `${id}-error` : undefined;
  const parts = [descriptionId, errorId].filter(Boolean);
  if (parts.length === 0) {
    return undefined;
  }
  return parts.join(' ');
};

const StringControl: React.FC<StringControlProps> = props => {
  const { id, data, handleChange, path, enabled, visible, label, required, description, errors } =
    props;
  if (!visible) {
    return null;
  }
  const hasDescription = Boolean(description);
  const hasError = Boolean(errors);
  const ariaDescribedBy = id
    ? computeAriaDescribedBy(id, hasDescription, hasError)
    : undefined;
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      descriptionId={hasDescription && id ? `${id}-description` : undefined}
      error={errors}
      errorId={hasError && id ? `${id}-error` : undefined}
      required={required}
    >
      <TextInput
        id={id}
        value={data ?? ''}
        onChange={(value: string) => handleChange(path, value)}
        disabled={!enabled}
        aria-invalid={hasError || undefined}
        aria-describedby={ariaDescribedBy}
      />
    </FormField>
  );
};

const MultilineStringControl: React.FC<StringControlProps> = props => {
  const { id, data, handleChange, path, enabled, visible, label, required, description, errors } =
    props;
  if (!visible) {
    return null;
  }
  const hasDescription = Boolean(description);
  const hasError = Boolean(errors);
  const ariaDescribedBy = id
    ? computeAriaDescribedBy(id, hasDescription, hasError)
    : undefined;
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      descriptionId={hasDescription && id ? `${id}-description` : undefined}
      error={errors}
      errorId={hasError && id ? `${id}-error` : undefined}
      required={required}
    >
      <TextArea
        id={id}
        value={data ?? ''}
        onChange={(value: string) => handleChange(path, value)}
        disabled={!enabled}
        aria-invalid={hasError || undefined}
        aria-describedby={ariaDescribedBy}
      />
    </FormField>
  );
};

const EnumControl: React.FC<EnumControlProps> = props => {
  const {
    id,
    data,
    handleChange,
    path,
    enabled,
    visible,
    label,
    required,
    description,
    errors,
    options
  } = props;
  if (!visible) {
    return null;
  }
  const hasDescription = Boolean(description);
  const hasError = Boolean(errors);
  const ariaDescribedBy = id
    ? computeAriaDescribedBy(id, hasDescription, hasError)
    : undefined;
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      descriptionId={hasDescription && id ? `${id}-description` : undefined}
      error={errors}
      errorId={hasError && id ? `${id}-error` : undefined}
      required={required}
    >
      <Select
        id={id}
        value={data ?? ''}
        onChange={(value: string) => handleChange(path, value)}
        disabled={!enabled}
        required={required}
        options={mapEnumOptions(options)}
        aria-invalid={hasError || undefined}
        aria-describedby={ariaDescribedBy}
      />
    </FormField>
  );
};

const MultiEnumControl: React.FC<MultiEnumControlProps> = props => {
  const {
    id,
    data,
    handleChange,
    path,
    enabled,
    visible,
    label,
    required,
    description,
    errors,
    options
  } = props;
  if (!visible) {
    return null;
  }
  const hasDescription = Boolean(description);
  const hasError = Boolean(errors);
  const ariaDescribedBy = id
    ? computeAriaDescribedBy(id, hasDescription, hasError)
    : undefined;
  const selectedValues: string[] = Array.isArray(data)
    ? data.map(value => String(value))
    : [];
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      descriptionId={hasDescription && id ? `${id}-description` : undefined}
      error={errors}
      errorId={hasError && id ? `${id}-error` : undefined}
      required={required}
    >
      <select
        id={id}
        multiple
        value={selectedValues}
        onChange={event => {
          const next = Array.from(event.target.selectedOptions).map(option => option.value);
          handleChange(path, next);
        }}
        disabled={!enabled}
        aria-invalid={hasError || undefined}
        aria-describedby={ariaDescribedBy}
        className="isu-select"
      >
        {mapEnumOptions(options).map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
};

const NumberControl: React.FC<NumberControlProps> = props => {
  const { id, data, handleChange, path, enabled, visible, label, required, description, errors } =
    props;
  if (!visible) {
    return null;
  }
  const hasDescription = Boolean(description);
  const hasError = Boolean(errors);
  const ariaDescribedBy = id
    ? computeAriaDescribedBy(id, hasDescription, hasError)
    : undefined;
  const stringValue = data === null || data === undefined ? '' : String(data);
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      descriptionId={hasDescription && id ? `${id}-description` : undefined}
      error={errors}
      errorId={hasError && id ? `${id}-error` : undefined}
      required={required}
    >
      <TextInput
        id={id}
        type="number"
        value={stringValue}
        onChange={(value: string) => {
          const next = value === '' ? undefined : Number(value);
          handleChange(path, next);
        }}
        disabled={!enabled}
        aria-invalid={hasError || undefined}
        aria-describedby={ariaDescribedBy}
      />
    </FormField>
  );
};

const RatingControl: React.FC<NumberControlProps> = props => {
  const { id, data, handleChange, path, enabled, visible, label, required, description, errors } =
    props;
  if (!visible) {
    return null;
  }
  const hasDescription = Boolean(description);
  const hasError = Boolean(errors);
  const ariaDescribedBy = id
    ? computeAriaDescribedBy(id, hasDescription, hasError)
    : undefined;
  const numericValue = typeof data === 'number' ? data : 0;
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      descriptionId={hasDescription && id ? `${id}-description` : undefined}
      error={errors}
      errorId={hasError && id ? `${id}-error` : undefined}
      required={required}
    >
      <Rating
        value={numericValue}
        onChange={(value: number) => handleChange(path, value)}
        disabled={!enabled}
        ariaLabel={typeof label === 'string' ? label : 'Rating'}
      />
      {ariaDescribedBy ? (
        <span id={ariaDescribedBy} className="isu-sr-only">
          {description}
        </span>
      ) : null}
    </FormField>
  );
};

const DateControl: React.FC<ControlProps> = props => {
  const { id, data, handleChange, path, enabled, visible, label, required, description, errors } =
    props;
  if (!visible) {
    return null;
  }
  const hasDescription = Boolean(description);
  const hasError = Boolean(errors);
  const ariaDescribedBy = id
    ? computeAriaDescribedBy(id, hasDescription, hasError)
    : undefined;
  const stringValue = data === null || data === undefined ? '' : String(data);
  return (
    <FormField
      id={id}
      label={label}
      description={description}
      descriptionId={hasDescription && id ? `${id}-description` : undefined}
      error={errors}
      errorId={hasError && id ? `${id}-error` : undefined}
      required={required}
    >
      <DatePicker
        id={id}
        value={stringValue}
        onChange={(value: string) => handleChange(path, value)}
        disabled={!enabled}
        aria-invalid={hasError || undefined}
        aria-describedby={ariaDescribedBy}
      />
    </FormField>
  );
};

interface GroupLayoutProps extends LayoutProps {}

const GroupRenderer: React.FC<GroupLayoutProps> = props => {
  const { visible, enabled, uischema, schema, path, renderers, cells } = props;
  if (!visible) {
    return null;
  }
  const group: any = uischema;
  const groupLabel: string | undefined = group.label;
  const groupDescription: string | undefined = group.description;
  return (
    <section className="isu-section">
      {groupLabel ? <h2 className="isu-heading-3">{groupLabel}</h2> : null}
      {groupDescription ? <p className="isu-body-sm">{groupDescription}</p> : null}
      <div className="isu-section-body">
        {Array.isArray(group.elements)
          ? group.elements.map((element: any, index: number) => (
              <JsonFormsDispatch
                key={index}
                uischema={element}
                schema={schema}
                path={path}
                enabled={enabled}
                renderers={renderers}
                cells={cells}
              />
            ))
          : null}
      </div>
    </section>
  );
};

interface LabelRendererProps {
  readonly text?: string;
  readonly visible: boolean;
}

const LabelRenderer: React.FC<LabelRendererProps> = ({ text, visible }) => {
  if (!visible || !text) {
    return null;
  }
  return <p className="isu-body-sm">{text}</p>;
};

// Ranks: the generic string/number controls are 3; anything more specific
// (enum, date, multi-enum, rating) must rank higher, otherwise JSON Forms
// keeps the first registered tester on a tie and renders a plain text input.
export const isuStringControlTester: RankedTester = rankWith(3, isStringControl);

export const isuMultilineStringControlTester: RankedTester = rankWith(
  4,
  and(isStringControl, optionIs('multi', true))
);

export const isuEnumControlTester: RankedTester = rankWith(4, isEnumControl);

const hasEnumItems = schemaMatches(
  schema =>
    hasType(schema, 'array') &&
    typeof schema.items === 'object' &&
    !Array.isArray(schema.items) &&
    (Array.isArray(schema.items.enum) || Array.isArray(schema.items.oneOf))
);

// An array whose items are an enum (`{ type: 'array', items: { enum: [...] } }`),
// or, as before, an enum control with `options.multi: true`.
export const isuMultiEnumControlTester: RankedTester = rankWith(
  5,
  and(uiTypeIs('Control'), (uischema, schema, context) =>
    hasEnumItems(uischema, schema, context) ||
    and(isEnumControl, optionIs('multi', true))(uischema, schema, context)
  )
);

export const isuNumberControlTester: RankedTester = rankWith(3, isNumberControl);

export const isuRatingControlTester: RankedTester = rankWith(
  5,
  and(isNumberControl, optionIs('format', 'rating'))
);

// `format: 'date'` in the schema or in the UI schema options.
export const isuDateControlTester: RankedTester = rankWith(4, and(isStringControl, isDateControl));

export const isuGroupTester: RankedTester = rankWith(3, uiTypeIs('Group'));

export const isuLabelTester: RankedTester = rankWith(3, uiTypeIs('Label'));

const StringControlRenderer = withJsonFormsControlProps(StringControl);
const MultilineStringControlRenderer = withJsonFormsControlProps(MultilineStringControl);
const EnumControlRenderer = withJsonFormsEnumProps(EnumControl);
const MultiEnumControlRenderer = withJsonFormsMultiEnumProps(MultiEnumControl);
const NumberControlRenderer = withJsonFormsControlProps(NumberControl);
const RatingControlRenderer = withJsonFormsControlProps(RatingControl);
const DateControlRenderer = withJsonFormsControlProps(DateControl);
const GroupLayoutRenderer = withJsonFormsLayoutProps(GroupRenderer);
const LabelRendererWrapped = withJsonFormsLabelProps(LabelRenderer);

export const isuRenderers: JsonFormsRendererRegistryEntry[] = [
  { tester: isuStringControlTester, renderer: StringControlRenderer },
  { tester: isuMultilineStringControlTester, renderer: MultilineStringControlRenderer },
  { tester: isuEnumControlTester, renderer: EnumControlRenderer },
  { tester: isuMultiEnumControlTester, renderer: MultiEnumControlRenderer },
  { tester: isuNumberControlTester, renderer: NumberControlRenderer },
  { tester: isuRatingControlTester, renderer: RatingControlRenderer },
  { tester: isuDateControlTester, renderer: DateControlRenderer },
  { tester: isuGroupTester, renderer: GroupLayoutRenderer },
  { tester: isuLabelTester, renderer: LabelRendererWrapped }
];

export const isuCells: JsonFormsCellRendererRegistryEntry[] = [];


export type { IsuJsonFormsI18nOptions, IsuJsonFormsLocale } from './i18n.js';
export { createIsuJsonFormsI18n } from './i18n.js';
