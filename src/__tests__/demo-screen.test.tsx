import { render, screen } from '@testing-library/react-native';

import DemoScreen from '../../app/index';

describe('écran de démo', () => {
  it('affiche le titre, un bouton principal et un lien', async () => {
    await render(<DemoScreen />);

    expect(screen.getByRole('heading', { name: 'BeckCol' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Nouvelle entrée' })).toBeOnTheScreen();
    expect(screen.getByText('Modifier')).toBeOnTheScreen();
  });
});
