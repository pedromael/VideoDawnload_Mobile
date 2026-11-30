# VideoDownloader Mobile

Aplicação móvel Expo/React Native para navegar, detetar vídeos e gerir downloads.
O serviço de extração é a API Flask localizada no submódulo `api/`, baseada em
yt-dlp. A extração só funciona para sites e formatos suportados pelo yt-dlp;
não contorna DRM nem outras proteções de acesso.

## Requisitos

- Node.js e npm compatíveis com o Expo SDK 54.
- Python 3.10+ para executar a API.
- Para APK local: Android SDK, Android SDK Platform/Build Tools e Java compatível
  com o projeto Android gerado pelo Expo.

## Instalação e execução

```sh
npm ci
npm start
```

Inicie a API num segundo terminal:

```sh
python3 -m venv api/.venv
api/.venv/bin/python -m pip install -r api/requirements.txt
cp api/.env.example api/.env
api/.venv/bin/python api/app.py
```

A API escuta em `0.0.0.0:5000`. Configure o endereço que o telemóvel consegue
alcançar antes de iniciar/compilar a aplicação:

```sh
# Emulador Android: 10.0.2.2 aponta para a máquina host.
export EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:5000

# Necessário apenas para a API HTTP local no Android.
export EXPO_PUBLIC_ALLOW_CLEARTEXT_API=true
npm start
```

Num dispositivo físico, substitua `10.0.2.2` pelo endereço IP da máquina na rede
local, mantenha API e dispositivo na mesma rede e permita a porta 5000 na
firewall. Para um serviço remoto, use HTTPS e não defina
`EXPO_PUBLIC_ALLOW_CLEARTEXT_API=true`.

## APK Android

Com Android SDK e Java instalados, defina o endereço da API antes de gerar o
projeto nativo e compilar:

```sh
export EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:5000
export EXPO_PUBLIC_ALLOW_CLEARTEXT_API=true
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
cd ..
mkdir -p exemplo
cp android/app/build/outputs/apk/release/app-release.apk exemplo/VideoDownloader.apk
```

O APK local deve ser usado apenas com uma API confiável na rede local. O
cleartext HTTP é habilitado no manifesto Android somente quando
`EXPO_PUBLIC_ALLOW_CLEARTEXT_API=true` durante o prebuild. Builds publicados
devem usar HTTPS e assinatura de release própria.

## Verificações

```sh
npm test
cd api && python3 -m unittest discover -s tests -v
```

Bundles Expo para verificar JavaScript/plataformas:

```sh
npx expo export --platform android
npx expo export --platform ios
```

`expo export` não substitui a compilação nativa de um APK.

## Documentação

- [Manutenção, arquitetura e resolução de problemas](docs/MANUTENCAO.md)
- [Instruções do APK de exemplo](exemplo/README.md)
- [API Flask](api/README.md)
