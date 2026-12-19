import { useLocalSearchParams } from 'expo-router';

import { DetailScreen } from '@/features/detail/detail-screen';

export default function DetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DetailScreen id={id} />;
}
