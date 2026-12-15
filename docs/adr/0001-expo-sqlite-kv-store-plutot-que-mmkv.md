# Stockage local via expo-sqlite/kv-store plutôt que MMKV

Les entrées sont persistées par Zustand `persist` dans `expo-sqlite/kv-store`, et non dans react-native-mmkv comme prévu au départ. Les deux offrent une API synchrone. kv-store fait partie d'Expo et suit le SDK, alors que MMKV v4 ajoute une dépendance native (Nitro Modules) à remettre à niveau à chaque montée de SDK, pour un gain de vitesse invisible avec quelques centaines d'entrées. AsyncStorage est écarté : le SDK 58 fournit la v2 alors que la v3, toute récente, change l'API.

## Consequences

Le store persistant porte une `version` et une fonction `migrate` dès la v1 : tout changement de format, ou de moteur de stockage, passe par une migration explicite.
