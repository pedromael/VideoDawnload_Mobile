import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { createBookmark } from '../models';
import { storageService } from '../services/storageService';

const BookmarkContext = createContext(null);

function bookmarkReducer(state, action) {
  switch (action.type) {
    case 'RESTORE':
      return action.payload;
    case 'ADD':
      return [action.payload, ...state];
    case 'REMOVE':
      return state.filter((b) => b.id !== action.payload);
    case 'REMOVE_BY_URL':
      return state.filter((b) => b.url !== action.payload);
    default:
      return state;
  }
}

export function BookmarkProvider({ children }) {
  const [bookmarks, dispatch] = useReducer(bookmarkReducer, []);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    storageService.bookmarks.load().then((saved) => {
      dispatch({ type: 'RESTORE', payload: saved || [] });
      setHasLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (hasLoaded) storageService.bookmarks.save(bookmarks);
  }, [hasLoaded, bookmarks]);

  const addBookmark = useCallback(({ url, title, favicon }) => {
    const existing = bookmarks.find((b) => b.url === url);
    if (existing) return existing;
    const bookmark = createBookmark({ url, title, favicon });
    dispatch({ type: 'ADD', payload: bookmark });
    return bookmark;
  }, [bookmarks]);

  const removeBookmark = useCallback((id) => {
    dispatch({ type: 'REMOVE', payload: id });
  }, []);

  const removeBookmarkByUrl = useCallback((url) => {
    dispatch({ type: 'REMOVE_BY_URL', payload: url });
  }, []);

  const isBookmarked = useCallback(
    (url) => bookmarks.some((b) => b.url === url),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    ({ url, title, favicon }) => {
      if (bookmarks.some((b) => b.url === url)) {
        dispatch({ type: 'REMOVE_BY_URL', payload: url });
        return false;
      }
      const bookmark = createBookmark({ url, title, favicon });
      dispatch({ type: 'ADD', payload: bookmark });
      return true;
    },
    [bookmarks]
  );

  return (
    <BookmarkContext.Provider
      value={{
        bookmarks,
        addBookmark,
        removeBookmark,
        removeBookmarkByUrl,
        isBookmarked,
        toggleBookmark,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export const useBookmarks = () => {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error('useBookmarks must be used within BookmarkProvider');
  return ctx;
};
