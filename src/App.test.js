import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MainApp from './MainApp';

test('renders career campus heading', () => {
  render(
    <MemoryRouter>
      <MainApp />
    </MemoryRouter>
  );
  const headingElement = screen.getByText(
    /Empowering Your Career Journey with Extraordinary Results/i
  );
  expect(headingElement).toBeInTheDocument();
});
