import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App.jsx';

describe('App', () => {
  it('renders the brand heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /kadak chai co\./i })).toBeInTheDocument();
  });
});
