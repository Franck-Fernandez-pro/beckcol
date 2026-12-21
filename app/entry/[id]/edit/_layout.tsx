import { Stack, useLocalSearchParams } from 'expo-router';

import { EntryEditSession } from '@/features/wizard/entry-edit-session';

export default function EditLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <EntryEditSession id={id}>
      <Stack screenOptions={{ headerShown: false }} />
    </EntryEditSession>
  );
}
