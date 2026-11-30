# Manutenção

## Arquitetura

- `App.js`: composição das telas e navegação inferior.
- `src/screens/`: navegador, downloads, histórico, biblioteca e definições.
- `src/providers/`: estado React e persistência de abas, downloads, histórico,
  favoritos e definições.
- `src/api/client.js` e `src/services/apiService.js`: comunicação HTTP com Flask.
- `src/download/downloadManager.js`: fila, progresso, cancelamento e gravação
  local/biblioteca multimédia.
- `api/`: submódulo com API Flask, integração yt-dlp e testes Python.

## Alterações e validação

1. Instalar dependências JS com `npm ci`; instalar as Python no ambiente virtual
   da API usando `api/requirements.txt`.
2. Executar `npm test` e `cd api && python3 -m unittest discover -s tests -v`.
3. Executar `python3 -m py_compile app.py config.py routes/api.py services/downloader.py utils/validators.py` a partir de `api/`.
4. Confirmar bundles com `npx expo export --platform android` e
   `npx expo export --platform ios`.
5. Para validar APK, compilar com Android SDK/Java e testar num emulador ou
   dispositivo com a API acessível pela rede.

Ao alterar dependências Expo/React Native, preferir `npx expo install` e validar
compatibilidade com o SDK antes de atualizar versões major. Rever `npm audit`
após alterações no lockfile.

## API local

Copiar `api/.env.example` para `api/.env`, instalar `api/requirements.txt` e
iniciar com `python app.py` a partir de `api/`. A configuração de desenvolvimento
usa a porta 5000. O endpoint de saúde é `GET /api/health`; a aplicação também
usa `POST /api/info` e `POST /api/download`.

`EXPO_PUBLIC_API_BASE_URL` é o endereço base, sem ser obrigatório incluir `/api`.
O cliente aceita ambos os formatos. Android Emulator usa
`http://10.0.2.2:5000` por padrão; dispositivos físicos precisam do IP LAN do
servidor ou de um endpoint HTTPS acessível.

Não guardar credenciais, tokens ou URLs privadas no repositório. O endpoint de
extração deve ser exposto apenas com controlos de rede apropriados: a API valida
que o host inicial resolve para endereços públicos, mas a política de saída da
rede também deve impedir destinos internos após redirecionamentos ou alterações
de DNS. Usar HTTPS em produção.

## Downloads e dados

- Só são oferecidos formatos diretos que já contêm áudio e vídeo. Formatos
  separados requerem muxing no backend e não devem ser apresentados como um
  download completo.
- Downloads em curso não sobrevivem ao encerramento do processo; ao reabrir,
  ficam marcados para retry.
- Os ficheiros e metadados são guardados no dispositivo. Testar permissões da
  biblioteca multimédia em Android e iOS após alterações nativas.
- Respeitar termos das plataformas e direitos de autor. Não implementar bypass
  de DRM, autenticação ou proteções de acesso.

## APK de desenvolvimento

O APK de exemplo é produzido em `exemplo/VideoDownloader.apk` pelo processo
descrito em [exemplo/README.md](../exemplo/README.md). O APK gerado localmente
com `assembleRelease` não substitui uma assinatura de distribuição; a assinatura
de publicação deve ser gerida separadamente e nunca versionada.
