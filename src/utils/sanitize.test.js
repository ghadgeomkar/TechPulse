import { describe, expect, it } from 'vitest';
import { sanitize } from './sanitize';

describe('sanitize', () => {
  it('removes script tags entirely', () => {
    const output = sanitize('<p>hello</p><script>alert(1)</script>');
    expect(output).toBe('<p>hello</p>');
  });

  it('strips event handler attributes and disallowed tags', () => {
    const output = sanitize('<img src="x" onerror="alert(1)"><b onclick="steal()">bold</b>');
    expect(output).not.toMatch(/onerror|onclick|<img/);
    expect(output).toContain('<b>bold</b>');
  });

  it('drops javascript: links', () => {
    const output = sanitize('<a href="javascript:alert(1)">click</a>');
    expect(output).not.toContain('javascript:');
  });

  it('keeps the allowed formatting tags', () => {
    const html = '<p><i>a</i> <em>b</em> <strong>c</strong></p><pre><code>x</code></pre><blockquote>q</blockquote><ul><li>1</li></ul>';
    expect(sanitize(html)).toBe(html);
  });

  it('forces safe attributes on links', () => {
    const container = document.createElement('div');
    container.innerHTML = sanitize('<a href="https://example.com">site</a>');
    const link = container.querySelector('a');
    expect(link.getAttribute('href')).toBe('https://example.com');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer nofollow');
  });

  it('returns an empty string for empty input', () => {
    expect(sanitize(null)).toBe('');
  });
});
