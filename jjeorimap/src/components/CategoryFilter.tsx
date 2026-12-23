import { CATEGORY_LABEL } from '../data/labels';
import type { PlaceCategory } from '../types/place';

export type CategoryValue = PlaceCategory | 'all';

const OPTIONS: [CategoryValue, string][] = [
  ['all', '전체'],
  ...(Object.entries(CATEGORY_LABEL) as [PlaceCategory, string][]),
];

interface CategoryFilterProps {
  value: CategoryValue;
  onChange: (value: CategoryValue) => void;
}

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <fieldset className="category-filter">
      <legend className="visually-hidden">장소 분류</legend>
      {OPTIONS.map(([option, label]) => (
        <label key={option} className="category-filter__option">
          <input
            className="category-filter__input visually-hidden"
            type="radio"
            name="category"
            value={option}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          <span className="category-filter__label">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
