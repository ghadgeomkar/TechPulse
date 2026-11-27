import DOMPurify from 'dompurify';

const ALLOWED_TAGS = ['a', 'p', 'i', 'em', 'b', 'strong', 'pre', 'code', 'br', 'ul', 'ol', 'li', 'blockquote'];
const ALLOWED_ATTR = ['href'];

// Links in user HTML open in a new tab without exposing window.opener or passing on referrer/SEO credit.
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer nofollow');
  }
});

// HN and Algolia return raw user HTML; the allowlist strips scripts, event handlers and javascript: URLs.
export function sanitize(html) {
  if (!html) return '';
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ADD_ATTR: ['target', 'rel'],
    ALLOW_DATA_ATTR: false,
  });
}
