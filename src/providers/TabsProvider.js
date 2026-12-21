import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { createTab } from '../models';
import { storageService } from '../services/storageService';
import { DEFAULT_TAB_URL } from '../core/constants';

const TabsContext = createContext(null);

const initialState = {
  tabs: [],
  activeTabId: null,
  closedTabs: [],
  showTabManager: false,
};

function tabsReducer(state, action) {
  switch (action.type) {
    case 'RESTORE': {
      return { ...state, ...action.payload };
    }
    case 'ADD_TAB': {
      const url = action.payload?.url || DEFAULT_TAB_URL;
      const newTab = createTab(url);
      return {
        ...state,
        tabs: [...state.tabs, newTab],
        activeTabId: newTab.id,
        showTabManager: false,
      };
    }
    case 'CLOSE_TAB': {
      const tabId = action.payload;
      if (state.tabs.length <= 1) return state;
      const idx = state.tabs.findIndex((t) => t.id === tabId);
      const closedTab = state.tabs.find((t) => t.id === tabId);
      const remaining = state.tabs.filter((t) => t.id !== tabId);
      let newActiveId = state.activeTabId;
      if (tabId === state.activeTabId) {
        const nextIdx = Math.min(idx, remaining.length - 1);
        newActiveId = remaining[nextIdx]?.id || remaining[0]?.id || null;
      }
      return {
        ...state,
        tabs: remaining,
        activeTabId: newActiveId,
        closedTabs: [closedTab, ...state.closedTabs].slice(0, 10),
      };
    }
    case 'RESTORE_LAST_TAB': {
      if (state.closedTabs.length === 0) return state;
      const [restored, ...rest] = state.closedTabs;
      return {
        ...state,
        tabs: [...state.tabs, restored],
        activeTabId: restored.id,
        closedTabs: rest,
      };
    }
    case 'SWITCH_TAB': {
      return { ...state, activeTabId: action.payload, showTabManager: false };
    }
    case 'UPDATE_TAB': {
      const { tabId, updates } = action.payload;
      return {
        ...state,
        tabs: state.tabs.map((t) =>
          t.id === (tabId || state.activeTabId) ? { ...t, ...updates } : t
        ),
      };
    }
    case 'SET_SHOW_TAB_MANAGER': {
      return { ...state, showTabManager: action.payload };
    }
    case 'SET_ACTIVE_TAB_ID': {
      return { ...state, activeTabId: action.payload };
    }
    default:
      return state;
  }
}

export function TabsProvider({ children }) {
  const [state, dispatch] = useReducer(tabsReducer, initialState);

  useEffect(() => {
    storageService.tabs.load().then((saved) => {
      if (saved?.tabs?.length > 0) {
        const tabs = saved.tabs.map((tab) => ({
          ...tab,
          sourceUrl: tab.sourceUrl || tab.url,
        }));
        dispatch({ type: 'RESTORE', payload: { ...saved, tabs } });
      } else {
        dispatch({ type: 'ADD_TAB' });
      }
    });
  }, []);

  useEffect(() => {
    if (state.tabs.length > 0) {
      storageService.tabs.save({
        tabs: state.tabs,
        activeTabId: state.activeTabId,
      });
    }
  }, [state.tabs, state.activeTabId]);

  const activeTab = state.tabs.find((t) => t.id === state.activeTabId) || state.tabs[0] || null;

  const addTab = useCallback((url) => dispatch({ type: 'ADD_TAB', payload: { url } }), []);
  const closeTab = useCallback((tabId) => dispatch({ type: 'CLOSE_TAB', payload: tabId }), []);
  const restoreLastTab = useCallback(() => dispatch({ type: 'RESTORE_LAST_TAB' }), []);
  const switchTab = useCallback((tabId) => dispatch({ type: 'SWITCH_TAB', payload: tabId }), []);
  const updateTab = useCallback(
    (updates, tabId) => dispatch({ type: 'UPDATE_TAB', payload: { tabId, updates } }),
    []
  );
  const setShowTabManager = useCallback(
    (show) => dispatch({ type: 'SET_SHOW_TAB_MANAGER', payload: show }),
    []
  );

  return (
    <TabsContext.Provider
      value={{
        ...state,
        activeTab,
        addTab,
        closeTab,
        restoreLastTab,
        switchTab,
        updateTab,
        setShowTabManager,
        dispatch,
      }}
    >
      {children}
    </TabsContext.Provider>
  );
}

export const useTabs = () => {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('useTabs must be used within TabsProvider');
  return ctx;
};
