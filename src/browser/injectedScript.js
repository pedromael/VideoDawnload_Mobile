export const injectedJavaScript = `
(function() {
  var posted = new Set();

  function send(type, payload) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: type, payload: payload }));
  }

  function normalize(url) {
    try {
      return new URL(url, window.location.href).href;
    } catch(e) {
      return null;
    }
  }

  function maybeVideoUrl(url) {
    if (!url) return false;
    var value = url.toLowerCase();
    if (value.startsWith('blob:') || value.startsWith('data:')) return true;
    return ['.mp4', '.m3u8', '.mov', '.webm', '.mkv', '.mpd'].some(function(ext) {
      return value.indexOf(ext) !== -1;
    });
  }

  function collectVideos() {
    var found = [];

    document.querySelectorAll('video').forEach(function(video) {
      var base = video.currentSrc || video.src;
      if (base) {
        found.push({
          url: base,
          width: video.videoWidth || null,
          height: video.videoHeight || null,
          duration: video.duration || null,
        });
      }
      video.querySelectorAll('source').forEach(function(source) {
        if (source.src) {
          var sizeAttr = source.getAttribute('size');
          var qualityAttr = source.getAttribute('label') || source.getAttribute('res');
          found.push({
            url: source.src,
            width: null,
            height: sizeAttr ? Number(sizeAttr) : null,
            duration: video.duration || null,
            qualityHint: qualityAttr || null,
          });
        }
      });
    });

    document.querySelectorAll('a, source').forEach(function(element) {
      var src = element.href || element.src;
      if (src && maybeVideoUrl(src)) {
        found.push({
          url: src,
          width: null,
          height: null,
          duration: null,
        });
      }
    });

    var normalized = found
      .map(function(item) {
        var normalizedUrl = normalize(item.url);
        if (!normalizedUrl) return null;
        return { url: normalizedUrl, width: item.width, height: item.height, duration: item.duration, qualityHint: item.qualityHint };
      })
      .filter(Boolean)
      .filter(function(item) {
        if (posted.has(item.url)) return false;
        posted.add(item.url);
        return true;
      });

    if (normalized.length > 0) {
      send('videos', normalized);
    }
    send('title', document.title || 'Sem t\u00edtulo');
  }

  var observer = new MutationObserver(function() { collectVideos(); });
  observer.observe(document.documentElement || document.body, { childList: true, subtree: true, attributes: true });

  collectVideos();
  setInterval(collectVideos, 2500);
  send('ready', window.location.href);
})();
true;
`;
