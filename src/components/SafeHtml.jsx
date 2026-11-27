import { useMemo } from 'react';
import { sanitize } from '../utils/sanitize';

// The only place in the app that uses dangerouslySetInnerHTML, and it always goes through sanitize().
// Raw API HTML is user-generated, so injecting it directly would be an XSS hole.
export default function SafeHtml({ html, as: Tag = 'div', className }) {
  const clean = useMemo(() => sanitize(html), [html]);
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: clean }} />;
}
