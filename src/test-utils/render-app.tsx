import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Home from '../../app/index';
import DetailRoute from '../../app/entry/[id]/index';
import StepRoute from '../../app/entry/[id]/edit/[step]';
import EditLayout from '../../app/entry/[id]/edit/_layout';

export function TestRootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
      <PortalHost />
    </GestureHandlerRootView>
  );
}

export const renderApp = (initialUrl?: string) =>
  renderRouter(
    {
      _layout: TestRootLayout,
      index: Home,
      'entry/[id]/index': DetailRoute,
      'entry/[id]/edit/_layout': EditLayout,
      'entry/[id]/edit/[step]': StepRoute,
    },
    initialUrl ? { initialUrl } : undefined
  );
