import React from 'react';
import { TabsProvider } from './TabsProvider';
import { DownloadsProvider } from './DownloadsProvider';
import { HistoryProvider } from './HistoryProvider';
import { SettingsProvider } from './SettingsProvider';
import { BookmarkProvider } from './BookmarkProvider';

export function AppProvider({ children }) {
  return (
    <SettingsProvider>
      <TabsProvider>
        <DownloadsProvider>
          <HistoryProvider>
            <BookmarkProvider>
              {children}
            </BookmarkProvider>
          </HistoryProvider>
        </DownloadsProvider>
      </TabsProvider>
    </SettingsProvider>
  );
}
