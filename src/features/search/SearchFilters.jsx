import { SEARCH_OPTIONS } from './useSearchFilters';

const LABELS = {
  type: { story: 'Stories', comment: 'Comments', ask: 'Ask HN', show: 'Show HN' },
  sort: { relevance: 'Relevance', date: 'Newest' },
  range: { all: 'All time', day: 'Last 24h', week: 'Past week', month: 'Past month', year: 'Past year' },
};

function FilterSelect({ id, label, value, options, onChange, disabled }) {
  return (
    <div className="search-filters__field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <select id={id} className="field__input" value={value} onChange={onChange} disabled={disabled}>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function SearchFilters({ filters, onChange }) {
  return (
    <div className="search-filters">
      <FilterSelect
        id="filter-type"
        label="Type"
        value={filters.type}
        options={SEARCH_OPTIONS.type.map((value) => [value, LABELS.type[value]])}
        onChange={(event) => onChange({ type: event.target.value })}
      />
      <FilterSelect
        id="filter-sort"
        label="Sort by"
        value={filters.sort}
        options={SEARCH_OPTIONS.sort.map((value) => [value, LABELS.sort[value]])}
        onChange={(event) => onChange({ sort: event.target.value })}
      />
      <FilterSelect
        id="filter-range"
        label="Time"
        value={filters.range}
        options={SEARCH_OPTIONS.range.map((value) => [value, LABELS.range[value]])}
        onChange={(event) => onChange({ range: event.target.value })}
      />
      <FilterSelect
        id="filter-points"
        label="Min points"
        value={filters.minPoints}
        options={SEARCH_OPTIONS.minPoints.map((value) => [value, value === 0 ? 'Any' : `${value}+`])}
        onChange={(event) => onChange({ minPoints: Number(event.target.value) })}
        disabled={filters.type === 'comment'}
      />
    </div>
  );
}
