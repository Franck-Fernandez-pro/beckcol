# beckcol

Journal de colonnes de Beck (TCC), en local sur iPhone.

## Essayer sur l'iPhone avec Expo Go

1. Mac et iPhone sur le même Wi-Fi, Expo Go installé sur l'iPhone.
2. `nvm use && npm ci`, puis `npm run go`.
3. Scanner le QR code avec l'appareil photo de l'iPhone.

Les entrées saisies dans Expo Go restent dans Expo Go. Metro doit tourner sur le Mac pour que l'app se charge.

## Installer ou réinstaller l'app sur l'iPhone

Avec un Apple ID gratuit, l'installation expire au bout de 7 jours. Pour la renouveler, iPhone branché et déverrouillé :

```bash
nvm use && npm ci
npm run ios -- --device --configuration Release
```

La configuration Release embarque le code : l'app se lance sans Metro ni Mac. Les entrées sont conservées tant que l'app n'est pas supprimée de l'iPhone.

La première fois :

1. Xcode › Settings › Accounts : ajouter l'Apple ID.
2. Appairer l'iPhone avec le Mac (Device Hub dans Xcode 27), puis activer Réglages › Confidentialité et sécurité › Mode développeur.
3. Ouvrir `ios/BeckCol.xcworkspace` et choisir la Personal Team dans Signing & Capabilities. Si `ios/` n'existe pas, `npx expo prebuild -p ios` le génère.
4. Après l'installation, faire confiance au certificat : Réglages › Général › VPN et gestion de l'appareil.

En cas d'échec :

- `pod install` signale des versions incompatibles : supprimer `ios/Podfile.lock` et relancer.
- L'iPhone refuse l'app (`ApplicationVerificationFailed`) : chercher `errSecInternalComponent` dans `.expo/xcodebuild.log`. S'il y est, autoriser `codesign` dans le trousseau, supprimer `BeckCol.app` du dossier de build et relancer.
