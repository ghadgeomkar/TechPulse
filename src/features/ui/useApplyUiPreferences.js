import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectUi } from './uiSlice';

// Theme and density are applied as data attributes on <html>; the CSS variables do the rest.
// "system" removes the attribute so the prefers-color-scheme media query decides.
export function useApplyUiPreferences() {
  const { theme, density } = useSelector(selectUi);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (density === 'compact') root.dataset.density = 'compact';
    else delete root.dataset.density;
  }, [density]);
}
