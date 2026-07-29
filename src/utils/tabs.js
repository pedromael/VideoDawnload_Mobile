export const createTab = (url = 'https://google.com') => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  url,
  title: 'Nova aba',
  videoLinks: [],
  detectedVideoUrl: '',
});
