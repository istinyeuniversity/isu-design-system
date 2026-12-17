import React, { useCallback, useMemo, useState } from 'react';

export interface RatingProps {
  readonly value?: number;
  readonly max?: number;
  readonly precision?: 1 | 0.5;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly readOnly?: boolean;
  readonly disabled?: boolean;
  readonly showValue?: boolean;
  readonly ariaLabel?: string;
  readonly onChange?: (value: number) => void;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

// Same star as the vanilla Rating; the CSS sizes it and clips the filled copy.
const StarIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

export const Rating: React.FC<RatingProps> = ({
  value = 0,
  max = 5,
  precision = 1,
  size = 'md',
  readOnly = false,
  disabled = false,
  showValue = false,
  ariaLabel = 'Rating',
  onChange
}) => {
  const [currentValue, setCurrentValue] = useState<number>(clamp(value, 0, max));
  const [previewValue, setPreviewValue] = useState<number | null>(null);
  const isInteractive = !readOnly && !disabled;
  const allowHalf = precision === 0.5;
  const sizeClass = useMemo(() => {
    if (size === 'sm') {
      return 'isu-rating-sm';
    }
    if (size === 'lg') {
      return 'isu-rating-lg';
    }
    return '';
  }, [size]);
  const effectiveValue = previewValue != null ? previewValue : currentValue;
  const handleCommit = useCallback(
    (next: number): void => {
      const clamped = clamp(next, 0, max);
      if (clamped === currentValue) {
        return;
      }
      setCurrentValue(clamped);
      if (onChange) {
        onChange(clamped);
      }
    },
    [currentValue, max, onChange]
  );
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (!isInteractive) {
      return;
    }
    let next = currentValue;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        next = currentValue - precision;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        next = currentValue + precision;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    handleCommit(next);
  };
  const computeHoverValue = (
    index: number,
    event: React.MouseEvent<HTMLButtonElement>
  ): number => {
    if (!allowHalf) {
      return index;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const isLeftHalf = event.clientX - rect.left <= rect.width / 2;
    return isLeftHalf ? index - 0.5 : index;
  };
  const rootClasses = ['isu-rating'];
  if (sizeClass) {
    rootClasses.push(sizeClass);
  }
  if (!isInteractive) {
    rootClasses.push('isu-rating-readonly');
  }
  const role = isInteractive ? 'slider' : 'img';
  const ariaDisabled = disabled ? 'true' : undefined;
  const stars = Array.from({ length: max }, (_unused, index) => {
    const position = index + 1;
    let fill: 'empty' | 'half' | 'full' = 'empty';
    if (effectiveValue >= position) {
      fill = 'full';
    } else if (effectiveValue >= position - 0.5) {
      fill = 'half';
    }
    const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>): void => {
      if (!isInteractive) {
        return;
      }
      setPreviewValue(computeHoverValue(position, event));
    };
    const handleMouseEnter = (event: React.MouseEvent<HTMLButtonElement>): void => {
      if (!isInteractive) {
        return;
      }
      setPreviewValue(computeHoverValue(position, event));
    };
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
      if (!isInteractive) {
        return;
      }
      event.preventDefault();
      const next = computeHoverValue(position, event);
      handleCommit(next);
      setPreviewValue(null);
    };
    const handleMouseLeave = (): void => {
      if (!isInteractive) {
        return;
      }
      setPreviewValue(null);
    };
    return (
      <button
        key={position}
        type="button"
        className="isu-rating-button"
        aria-label={`${position} ${position === 1 ? 'star' : 'stars'}`}
        tabIndex={-1}
        disabled={!isInteractive}
        data-fill={fill}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        <span className="isu-rating-star-wrap">
          <span className="isu-rating-star-empty" aria-hidden="true">
            <StarIcon />
          </span>
          <span className="isu-rating-star-filled" aria-hidden="true">
            <StarIcon />
          </span>
        </span>
      </button>
    );
  });
  return (
    <div
      className={rootClasses.join(' ')}
      role={role}
      aria-label={ariaLabel}
      aria-valuemin={isInteractive ? 0 : undefined}
      aria-valuemax={isInteractive ? max : undefined}
      aria-valuenow={isInteractive ? currentValue : undefined}
      aria-valuetext={isInteractive ? `${currentValue} of ${max}` : undefined}
      aria-disabled={ariaDisabled}
      tabIndex={isInteractive ? 0 : -1}
      onKeyDown={handleKeyDown}
    >
      {stars}
      {showValue ? (
        <span className="isu-rating-label">
          {currentValue}/{max}
        </span>
      ) : null}
    </div>
  );
};

