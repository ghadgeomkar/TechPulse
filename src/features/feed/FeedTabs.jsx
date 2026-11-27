import { useTransition } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { FEEDS } from '../../services/hn';
import './FeedTabs.css';

export default function FeedTabs() {
  const navigate = useNavigate();
  // A transition keeps the current list interactive and visible while the next feed renders.
  const [isPending, startTransition] = useTransition();

  const goTo = (event, path) => {
    event.preventDefault();
    startTransition(() => navigate(path));
  };

  return (
    <nav className="feed-tabs" aria-label="Feeds" data-pending={isPending || undefined}>
      <ul className="feed-tabs__list">
        {Object.entries(FEEDS).map(([key, feed]) => {
          const path = key === 'top' ? '/' : `/${key}`;
          return (
            <li key={key}>
              <NavLink
                to={path}
                end
                className="feed-tabs__link"
                onClick={(event) => goTo(event, path)}
              >
                {feed.label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
