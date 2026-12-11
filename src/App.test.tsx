import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('affiche le titre Vision 360', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Vision 360' })).toBeInTheDocument();
  });
});
