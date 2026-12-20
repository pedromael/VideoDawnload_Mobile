const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const babel = require('@babel/core');

const projectRoot = path.resolve(__dirname, '..');
const moduleCache = new Map();

function loadProjectModule(relativePath, mocks = {}) {
  const filename = path.resolve(projectRoot, relativePath);
  if (moduleCache.has(filename)) return moduleCache.get(filename).exports;

  const { code } = babel.transformFileSync(filename, {
    babelrc: false,
    configFile: false,
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  });
  const loadedModule = { exports: {} };
  moduleCache.set(filename, loadedModule);
  const localRequire = (request) => {
    if (Object.hasOwn(mocks, request)) return mocks[request];
    if (request.startsWith('.')) {
      const dependencyPath = path.resolve(path.dirname(filename), `${request}.js`);
      return loadProjectModule(path.relative(projectRoot, dependencyPath));
    }
    return require(request);
  };
  new Function('module', 'exports', 'require', code)(
    loadedModule,
    loadedModule.exports,
    localRequire
  );
  return loadedModule.exports;
}

test('address handling distinguishes valid URLs from Google search queries', () => {
  const { isLikelyUrl, isValidHttpUrl, normalizeAddress } = loadProjectModule(
    'src/utils/address.js'
  );

  assert.equal(isValidHttpUrl('https://example.com/video.mp4'), true);
  assert.equal(isValidHttpUrl('http://127.0.0.1:8080/video'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('https://user:secret@example.com'), false);
  assert.equal(isValidHttpUrl('https://256.256.256.256'), false);
  assert.equal(normalizeAddress('example.com'), 'https://example.com');
  assert.equal(normalizeAddress('https://github.com'), 'https://github.com');
  assert.equal(normalizeAddress('news.example.com/article'), 'https://news.example.com/article');
  assert.equal(
    normalizeAddress('42 school luanda'),
    'https://www.google.com/search?q=42%20school%20luanda'
  );
  assert.equal(
    normalizeAddress('best programming languages 2026'),
    'https://www.google.com/search?q=best%20programming%20languages%202026'
  );
  assert.equal(
    normalizeAddress('cats & dogs?'),
    'https://www.google.com/search?q=cats%20%26%20dogs%3F'
  );
  assert.equal(isLikelyUrl('github.com/path'), true);
  assert.equal(isLikelyUrl('github'), false);
});

test('download URL filtering excludes non-HTTP and segmented streams', () => {
  const { isUnsupportedDownloadUrl } = loadProjectModule('src/utils/video.js');

  assert.equal(isUnsupportedDownloadUrl('blob:https://example.com/id'), true);
  assert.equal(isUnsupportedDownloadUrl('data:video/mp4;base64,abc'), true);
  assert.equal(isUnsupportedDownloadUrl('https://cdn.example/video.m3u8?token=x'), true);
  assert.equal(isUnsupportedDownloadUrl('https://cdn.example/video.mpd'), true);
  assert.equal(isUnsupportedDownloadUrl('https://cdn.example/video.mp4?token=x'), false);
});

test('download filenames are safe and ignore URL query strings', () => {
  const { getFileNameFromUrl } = loadProjectModule('src/utils/video.js');

  assert.equal(
    getFileNameFromUrl('https://cdn.example/My%20video.mp4?token=secret'),
    'My_video.mp4'
  );
  const unsafeName = getFileNameFromUrl('https://cdn.example/%2F..%2Fprivate%20video.mp4');
  assert.match(unsafeName, /^[a-zA-Z0-9._-]+$/);
  assert.equal(unsafeName.includes('..'), false);
});

test('download manager reports progress, starts queued work and cancels transfers', async () => {
  const transfers = new Map();
  const deletedUris = [];
  const fileSystem = {
    documentDirectory: 'file:///downloads/',
    createDownloadResumable: (url, fileUri, options, onProgress) => {
      let resolveDownload;
      let rejectDownload;
      const result = new Promise((resolve, reject) => {
        resolveDownload = resolve;
        rejectDownload = reject;
      });
      transfers.set(fileUri, { resolveDownload, rejectDownload, onProgress });
      return {
        downloadAsync: () => result,
        cancelAsync: async () => rejectDownload(new Error('cancelled')),
      };
    },
    deleteAsync: async (uri) => deletedUris.push(uri),
  };
  const manager = loadProjectModule('src/download/downloadManager.js', {
    'react-native': { Platform: { OS: 'web' } },
    'expo-file-system/legacy': fileSystem,
    'expo-media-library': {},
  }).downloadManager;
  const updates = [];
  manager.setOnUpdate((download) => updates.push({ ...download }));
  manager.setMaxSimultaneous(1);

  manager.startDownload({
    id: 'first',
    url: 'https://cdn.example/first.mp4',
    format: 'mp4',
  });
  manager.startDownload({
    id: 'second',
    url: 'https://cdn.example/second.mp4',
    format: 'mp4',
  });
  await new Promise(setImmediate);

  const firstUri = [...transfers.keys()][0];
  transfers.get(firstUri).onProgress({
    totalBytesWritten: 50,
    totalBytesExpectedToWrite: 100,
  });
  assert.equal(updates.find((item) => item.id === 'second').status, 'queued');
  assert.equal(updates.findLast((item) => item.id === 'first').progress, 0.5);

  transfers.get(firstUri).resolveDownload({ uri: firstUri });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  assert.equal(updates.findLast((item) => item.id === 'first').status, 'completed');
  assert.equal(manager.getActiveCount(), 1);

  const secondUri = [...transfers.keys()].find((uri) => uri !== firstUri);
  await manager.cancelDownload('second');
  await new Promise(setImmediate);
  assert.deepEqual(deletedUris, [secondUri]);
  assert.equal(manager.getActiveCount(), 0);
  assert.equal(updates.some((item) => item.id === 'second' && item.status === 'error'), false);
  manager.setOnUpdate(null);
});

test('API client uses the Flask route contract and normalizes an /api base URL', async () => {
  const { ApiClient } = loadProjectModule('src/api/client.js', {
    'react-native': { Platform: { OS: 'android' } },
  });
  const client = new ApiClient('https://api.example.test/api/');
  const requests = [];
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => {
    requests.push({ url, options });
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify(
        url.endsWith('/health')
          ? { status: 'online' }
          : { success: true, download_url: 'https://cdn.example/video.mp4', format_id: '18' }
      ),
    };
  };

  try {
    assert.deepEqual(await client.health(), { status: 'online' });
    assert.deepEqual(await client.getInfo('https://example.test/video'), {
      success: true,
      download_url: 'https://cdn.example/video.mp4',
      format_id: '18',
    });
    assert.deepEqual(
      await client.getDownload('https://example.test/video', '18'),
      {
        success: true,
        download_url: 'https://cdn.example/video.mp4',
        format_id: '18',
      }
    );
    assert.deepEqual(
      requests.map(({ url }) => url),
      [
        'https://api.example.test/api/health',
        'https://api.example.test/api/info',
        'https://api.example.test/api/download',
      ]
    );
    assert.deepEqual(JSON.parse(requests[2].options.body), {
      url: 'https://example.test/video',
      format_id: '18',
    });

    const emulatorClient = new ApiClient();
    await emulatorClient.health();
    assert.equal(requests[3].url, 'http://10.0.2.2:5000/api/health');
  } finally {
    global.fetch = originalFetch;
  }
});
