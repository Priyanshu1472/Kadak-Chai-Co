import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import ChaiCup from '../src/components/home/ChaiCup.jsx';

describe('ChaiCup', () => {
  it('is decorative and hidden from screen readers', () => {
    const { container } = render(<ChaiCup />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.chai-steam-wisp')).toHaveLength(5);
  });

  it('uses unique, url-safe gradient ids when rendered twice', () => {
    const { container } = render(
      <>
        <ChaiCup />
        <ChaiCup />
      </>
    );
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^[a-zA-Z0-9_-]+$/));

    // Every url(#...) reference must point to an element that exists.
    const refs = [...container.innerHTML.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]);
    refs.forEach((ref) => expect(ids).toContain(ref));
  });
});
