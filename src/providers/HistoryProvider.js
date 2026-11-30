import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { createHistoryItem } from '../models';
import { storageService } from '../services/storageService';
import { MAX_HISTORY_ITEMS } from '../core/constants';

const HistoryContext = createContext(null);

const initialState = {
  items: [],
  searchQuery: '',
  filterType: 'all',
};

function historyReducer(state, action) {
  switch (action.type) {
    case 'RESTORE': {
      return { ...state, items: action.payload };
    }
    case 'ADD_ITEM': {
      const items = [action.payload, ...state.items].slice(0, MAX_HISTORY_ITEMS);
      return { ...state, items };
    }
    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };
    }
    case 'CLEAR_ALL': {
      return { ...state, items: [] };
    }
    case 'TOGGLE_FAVORITE': {
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload ? { ...item, favorite: !item.favorite } : item
        ),
      };
    }
    case 'SET_SEARCH': {
      return { ...state, searchQuery: action.payload };
    }
    case 'SET_FILTER': {
      return { ...state, filterType: action.payload };
    }
    default:
      return state;
  }
}

export function HistoryProvider({ children }) {
  const [state, dispatch] = useReducer(historyReducer, initialState);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    storageService.history.load().then((saved) => {
      dispatch({ type: 'RESTORE', payload: saved || [] });
      setHasLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (hasLoaded) storageService.history.save(state.items);
  }, [hasLoaded, state.items]);

  const addItem = useCallback((itemData) => {
    const item = createHistoryItem(itemData);
    dispatch({ type: 'ADD_ITEM', payload: item });
    return item;
  }, []);

  const removeItem = useCallback((id) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const clearAll = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const toggleFavorite = useCallback((id) => {
    dispatch({ type: 'TOGGLE_FAVORITE', payload: id });
  }, []);

  const setSearch = useCallback((query) => {
    dispatch({ type: 'SET_SEARCH', payload: query });
  }, []);

  const setFilter = useCallback((filterType) => {
    dispatch({ type: 'SET_FILTER', payload: filterType });
  }, []);

  const filteredItems = state.items.filter((item) => {
    if (state.filterType !== 'all' && item.type !== state.filterType) return false;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      return (
        item.title?.toLowerCase().includes(q) ||
        item.url?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <HistoryContext.Provider
      value={{
        items: state.items,
        filteredItems,
        searchQuery: state.searchQuery,
        filterType: state.filterType,
        addItem,
        removeItem,
        clearAll,
        toggleFavorite,
        setSearch,
        setFilter,
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
}

export const useHistory = () => {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used within HistoryProvider');
  return ctx;
};
