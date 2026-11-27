import { createSlice } from '@reduxjs/toolkit';

export const THEMES = ['system', 'light', 'dark'];
export const DENSITIES = ['comfortable', 'compact'];

const initialState = {
  theme: 'system',
  density: 'comfortable',
  openLinksInNewTab: true,
  // Not persisted: true while the header search box has focus (pauses feed polling).
  isSearchFocused: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme(state, action) {
      if (THEMES.includes(action.payload)) state.theme = action.payload;
    },
    setDensity(state, action) {
      if (DENSITIES.includes(action.payload)) state.density = action.payload;
    },
    setOpenLinksInNewTab(state, action) {
      state.openLinksInNewTab = Boolean(action.payload);
    },
    setSearchFocused(state, action) {
      state.isSearchFocused = action.payload;
    },
  },
});

export const { setTheme, setDensity, setOpenLinksInNewTab, setSearchFocused } = uiSlice.actions;
export default uiSlice.reducer;

export function loadUiState(saved) {
  if (!saved || typeof saved !== 'object') return initialState;
  return {
    ...initialState,
    theme: THEMES.includes(saved.theme) ? saved.theme : initialState.theme,
    density: DENSITIES.includes(saved.density) ? saved.density : initialState.density,
    openLinksInNewTab:
      typeof saved.openLinksInNewTab === 'boolean' ? saved.openLinksInNewTab : initialState.openLinksInNewTab,
  };
}

export const selectUi = (state) => state.ui;
