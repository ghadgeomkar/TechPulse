import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import { setSearchFocused } from '../features/ui/uiSlice';
import SettingsMenu from '../features/ui/SettingsMenu';
import AuthMenu from '../features/auth/AuthMenu';
import './Header.css';

function HeaderSearch() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [query, setQuery] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    setQuery('');
    event.currentTarget.querySelector('input')?.blur();
  };

  return (
    <form className="site-header__search" role="search" onSubmit={handleSubmit}>
      <label htmlFor="header-search" className="visually-hidden">
        Search Hacker News
      </label>
      <input
        id="header-search"
        className="site-header__search-input"
        type="search"
        placeholder="Search…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        // While the user is typing a search, feed polling pauses (see useLatestFeedIds).
        onFocus={() => dispatch(setSearchFocused(true))}
        onBlur={() => dispatch(setSearchFocused(false))}
      />
    </form>
  );
}

export default function Header() {
  const { pathname } = useLocation();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="TechPulse home">
          <img src="/favicon.svg" alt="" width="24" height="24" />
          <span>TechPulse</span>
        </Link>
        <nav className="site-header__nav" aria-label="Main">
          <NavLink to="/bookmarks" className="site-header__link">
            Bookmarks
          </NavLink>
          <NavLink to="/insights" className="site-header__link">
            Insights
          </NavLink>
        </nav>
        {pathname !== '/search' && <HeaderSearch />}
        <div className="site-header__actions">
          <SettingsMenu />
          <AuthMenu />
        </div>
      </div>
    </header>
  );
}
