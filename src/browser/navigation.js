export const browserNavigation = {
  goBack: (webViewRef) => {
    webViewRef.current?.goBack();
  },
  goForward: (webViewRef) => {
    webViewRef.current?.goForward();
  },
  reload: (webViewRef) => {
    webViewRef.current?.reload();
  },
  stopLoading: (webViewRef) => {
    webViewRef.current?.stopLoading();
  },
  goHome: (webViewRef, updateTab) => {
    const homeUrl = 'https://www.google.com';
    if (updateTab) {
      updateTab({ url: homeUrl, title: 'Nova aba', videoLinks: [], detectedVideoUrl: null });
    }
    webViewRef.current?.loadUrl(homeUrl);
  },
  loadUrl: (webViewRef, url) => {
    webViewRef.current?.loadUrl(url);
  },
};
