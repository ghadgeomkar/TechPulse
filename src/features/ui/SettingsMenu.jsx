import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Popover from '../../components/Popover';
import { selectUi, setDensity, setOpenLinksInNewTab, setTheme } from './uiSlice';
import './SettingsMenu.css';

const THEME_LABELS = { system: 'System', light: 'Light', dark: 'Dark' };
const DENSITY_LABELS = { comfortable: 'Comfortable', compact: 'Compact' };

function RadioGroup({ legend, name, value, options, onChange }) {
  return (
    <fieldset className="settings__group">
      <legend className="settings__legend">{legend}</legend>
      <div className="settings__options">
        {Object.entries(options).map(([optionValue, label]) => (
          <label key={optionValue} className="settings__option">
            <input
              type="radio"
              name={name}
              value={optionValue}
              checked={value === optionValue}
              onChange={() => onChange(optionValue)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function SettingsMenu() {
  const dispatch = useDispatch();
  const { theme, density, openLinksInNewTab } = useSelector(selectUi);
  const [isOpen, setOpen] = useState(false);
  const buttonRef = useRef(null);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="icon-button"
        aria-label="Settings"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </svg>
      </button>
      {isOpen && (
        <Popover anchorRef={buttonRef} label="Settings" onClose={() => setOpen(false)}>
          <div className="settings">
            <RadioGroup
              legend="Theme"
              name="theme"
              value={theme}
              options={THEME_LABELS}
              onChange={(value) => dispatch(setTheme(value))}
            />
            <RadioGroup
              legend="Density"
              name="density"
              value={density}
              options={DENSITY_LABELS}
              onChange={(value) => dispatch(setDensity(value))}
            />
            <label className="settings__option">
              <input
                type="checkbox"
                checked={openLinksInNewTab}
                onChange={(event) => dispatch(setOpenLinksInNewTab(event.target.checked))}
              />
              Open links in a new tab
            </label>
          </div>
        </Popover>
      )}
    </>
  );
}
