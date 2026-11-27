import { Link } from 'react-router';
import EmptyState from '../components/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState title="Page not found" message="That page doesn’t exist.">
        <Link className="button" to="/">
          Back to top stories
        </Link>
      </EmptyState>
    </div>
  );
}
