import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '../utils/api';
import {
  CRISIS_HELPLINES as FALLBACK_CRISIS_HELPLINES,
  PRIMARY_INDIA_HELPLINES as FALLBACK_PRIMARY_HELPLINES,
  WELLNESS_ACTIVITIES as FALLBACK_WELLNESS_ACTIVITIES,
} from '../data/wellnessData';

const AppContext = createContext(null);
const THEME_KEY = 'mindcare_theme_v1';

function readInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(() => Boolean(getAuthToken()));
  const [isSyncing, setIsSyncing] = useState(false);
  const [backendError, setBackendError] = useState('');

  const [moods, setMoods] = useState([]);
  const [journals, setJournals] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [wellnessActivities, setWellnessActivities] = useState(FALLBACK_WELLNESS_ACTIVITIES);
  const [completedWellness, setCompletedWellness] = useState([]);
  const [savedWellness, setSavedWellness] = useState([]);
  const [dailyPlan, setDailyPlan] = useState(null);
  const [helplines, setHelplines] = useState({
    primaryIndia: FALLBACK_PRIMARY_HELPLINES,
    additional: FALLBACK_CRISIS_HELPLINES,
  });

  const [privacyBlur, setPrivacyBlur] = useState(false);
  const [theme, setTheme] = useState(readInitialTheme);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const hydrateWorkspaceData = useCallback(async () => {
    const [moodList, journalList, chatList, wellnessRes, planRes] = await Promise.all([
      apiRequest('/api/moods'),
      apiRequest('/api/journals'),
      apiRequest('/api/chat'),
      apiRequest('/api/wellness'),
      apiRequest('/api/plan'),
    ]);

    setMoods(moodList || []);
    setJournals(journalList || []);
    setChatMessages(chatList || []);
    if (wellnessRes?.activities?.length) {
      setWellnessActivities(wellnessRes.activities);
    }
    setCompletedWellness(wellnessRes?.completedIds || []);
    setSavedWellness(wellnessRes?.savedIds || []);
    setDailyPlan(planRes || null);
    setBackendError('');
  }, []);

  // Load public helplines from PostgreSQL + restore authenticated session on startup
  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const hl = await apiRequest('/api/support/helplines', { auth: false });
        if (active && hl?.primaryIndia?.length) {
          setHelplines(hl);
        }
      } catch {
        // Fallback helplines remain loaded
      }

      const token = getAuthToken();
      if (!token) {
        if (active) setIsBootstrapping(false);
        return;
      }

      try {
        const me = await apiRequest('/api/auth/me');
        if (!active) return;
        setUser(me);
        await hydrateWorkspaceData();
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          setAuthToken(null);
          setUser(null);
        } else {
          setBackendError(err.message);
        }
      } finally {
        if (active) setIsBootstrapping(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [hydrateWorkspaceData]);

  // Auth Actions
  const register = async ({ name, email, password }) => {
    setIsSyncing(true);
    try {
      const res = await apiRequest('/api/auth/register', {
        method: 'POST',
        auth: false,
        body: { name, email, password },
      });
      setAuthToken(res.access_token);
      setUser(res.user);
      await hydrateWorkspaceData();
      showToast(`Welcome to MindCare AI, ${res.user.name.split(' ')[0]}!`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    } finally {
      setIsSyncing(false);
    }
  };

  const login = async ({ email, password }) => {
    setIsSyncing(true);
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        auth: false,
        body: { email, password },
      });
      setAuthToken(res.access_token);
      setUser(res.user);
      await hydrateWorkspaceData();
      showToast(`Welcome back, ${res.user.name.split(' ')[0]}!`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    } finally {
      setIsSyncing(false);
    }
  };

  const loginDemo = async () => {
    setIsSyncing(true);
    try {
      const res = await apiRequest('/api/auth/demo', { method: 'POST', auth: false });
      setAuthToken(res.access_token);
      setUser(res.user);
      await hydrateWorkspaceData();
      showToast('Entered Demo Workspace connected to PostgreSQL.');
      return { ok: true };
    } catch (err) {
      showToast(err.message);
      return { ok: false, error: err.message };
    } finally {
      setIsSyncing(false);
    }
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    setMoods([]);
    setJournals([]);
    setChatMessages([]);
    setCompletedWellness([]);
    setSavedWellness([]);
    setDailyPlan(null);
    setPrivacyBlur(false);
    showToast('Signed out safely');
  };

  // Mood Actions
  const addMood = async ({ moodId, intensity, tags, note }) => {
    try {
      const created = await apiRequest('/api/moods', {
        method: 'POST',
        body: { moodId, intensity, tags, note },
      });
      setMoods((prev) => [created, ...prev]);
      showToast('Daily mood check-in saved to database');
      return created;
    } catch (err) {
      showToast(err.message);
      return null;
    }
  };

  const deleteMood = async (id) => {
    try {
      await apiRequest(`/api/moods/${id}`, { method: 'DELETE' });
      setMoods((prev) => prev.filter((m) => m.id !== id));
      showToast('Mood entry removed');
    } catch (err) {
      showToast(err.message);
    }
  };

  // Private Journal Actions
  const addJournal = async ({ title, moodId, tags = [], content }) => {
    try {
      const created = await apiRequest('/api/journals', {
        method: 'POST',
        body: { title, moodId, tags, content },
      });
      setJournals((prev) => [created, ...prev]);
      showToast('Journal entry saved to database');
      return created;
    } catch (err) {
      showToast(err.message);
      return null;
    }
  };

  const updateJournal = async (id, updates) => {
    try {
      const updated = await apiRequest(`/api/journals/${id}`, {
        method: 'PUT',
        body: updates,
      });
      setJournals((prev) => prev.map((item) => (item.id === id ? updated : item)));
      showToast('Journal entry updated');
    } catch (err) {
      showToast(err.message);
    }
  };

  const deleteJournal = async (id) => {
    try {
      await apiRequest(`/api/journals/${id}`, { method: 'DELETE' });
      setJournals((prev) => prev.filter((j) => j.id !== id));
      showToast('Journal entry deleted');
    } catch (err) {
      showToast(err.message);
    }
  };

  const requestReflectiveQuestions = async ({ content, moodId, tags, consent }) => {
    const res = await apiRequest('/api/journals/reflective-questions', {
      method: 'POST',
      body: { content, moodId, tags, consent },
    });
    return res;
  };

  const requestJournalSummary = async (journalId, consent = true) => {
    const res = await apiRequest(`/api/journals/${journalId}/summarize`, {
      method: 'POST',
      body: { consent },
    });
    return res;
  };

  // Insights
  const fetchInsights = useCallback(async (days = 7) => {
    return apiRequest(`/api/insights?days=${days}`);
  }, []);

  // Wellness Ideas Actions
  const toggleCompletedWellness = async (activityId) => {
    try {
      const res = await apiRequest(`/api/wellness/${activityId}/toggle-complete`, {
        method: 'POST',
      });
      setCompletedWellness((prev) =>
        res.isCompleted ? [...new Set([...prev, activityId])] : prev.filter((id) => id !== activityId)
      );
      showToast(res.isCompleted ? 'Marked practiced today!' : 'Removed from completed');
    } catch (err) {
      showToast(err.message);
    }
  };

  const toggleSavedWellness = async (activityId) => {
    try {
      const res = await apiRequest(`/api/wellness/${activityId}/toggle-save`, {
        method: 'POST',
      });
      setSavedWellness((prev) =>
        res.isSaved ? [...new Set([...prev, activityId])] : prev.filter((id) => id !== activityId)
      );
      showToast(res.isSaved ? 'Saved to your wellness favorites' : 'Removed from favorites');
    } catch (err) {
      showToast(err.message);
    }
  };

  // Personalized Daily Wellness Plan Actions
  const regenerateDailyPlan = async ({ moodId, goals, preferences } = {}) => {
    try {
      const updated = await apiRequest('/api/plan', {
        method: 'PUT',
        body: { moodId, goals, preferences, regenerate: true },
      });
      setDailyPlan(updated);
      showToast('Generated a fresh daily wellness plan');
    } catch (err) {
      showToast(err.message);
    }
  };

  const updatePlanSettings = async ({ moodId, goals, preferences }) => {
    try {
      const updated = await apiRequest('/api/plan', {
        method: 'PUT',
        body: { moodId, goals, preferences, regenerate: false },
      });
      setDailyPlan(updated);
    } catch (err) {
      showToast(err.message);
    }
  };

  const togglePlanItem = async (itemId) => {
    try {
      const updated = await apiRequest(`/api/plan/items/${itemId}/toggle`, {
        method: 'POST',
      });
      setDailyPlan(updated);
    } catch (err) {
      showToast(err.message);
    }
  };

  const addCustomPlanItem = async ({ title, duration, category }) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    try {
      const updated = await apiRequest('/api/plan/items', {
        method: 'POST',
        body: {
          title: cleanTitle,
          duration: duration.trim() || '10 min',
          category: category || 'Custom',
        },
      });
      setDailyPlan(updated);
      showToast('Added custom activity to your daily plan');
    } catch (err) {
      showToast(err.message);
    }
  };

  const removePlanItem = async (itemId) => {
    try {
      const updated = await apiRequest(`/api/plan/items/${itemId}`, {
        method: 'DELETE',
      });
      setDailyPlan(updated);
      showToast('Activity removed from daily plan');
    } catch (err) {
      showToast(err.message);
    }
  };

  // Chat Actions
  const sendChatMessage = async (text) => {
    const msgs = await apiRequest('/api/chat', {
      method: 'POST',
      body: { text },
    });
    setChatMessages((prev) => [...prev, ...(msgs || [])]);
    return msgs;
  };

  const resetChat = async () => {
    try {
      const fresh = await apiRequest('/api/chat', { method: 'DELETE' });
      setChatMessages(fresh || []);
      showToast('Chat conversation reset');
    } catch (err) {
      showToast(err.message);
    }
  };

  // 1-Click Presentation Demo Data Loaders
  const loadDemoSampleData = async () => {
    setIsSyncing(true);
    try {
      await apiRequest('/api/data/load-demo', { method: 'POST' });
      await hydrateWorkspaceData();
      showToast('Loaded 7-day sample mood logs & journal entries in PostgreSQL!');
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  const load30DaySampleData = async () => {
    setIsSyncing(true);
    try {
      await apiRequest('/api/data/load-30day-demo', { method: 'POST' });
      await hydrateWorkspaceData();
      showToast('Loaded 30-day sample mood history in PostgreSQL!');
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  // Privacy Control: Wipe current user's personal entries
  const wipePersonalData = async () => {
    setIsSyncing(true);
    try {
      await apiRequest('/api/data/clear', { method: 'DELETE' });
      await hydrateWorkspaceData();
      setPrivacyBlur(false);
      showToast('All personal mood, journal, plan, and chat data cleared from database');
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isBootstrapping,
        isSyncing,
        backendError,
        moods,
        journals,
        chatMessages,
        wellnessActivities,
        completedWellness,
        savedWellness,
        dailyPlan,
        helplines,
        privacyBlur,
        setPrivacyBlur,
        theme,
        toggleTheme,
        toasts,
        showToast,
        register,
        login,
        loginDemo,
        logout,
        addMood,
        deleteMood,
        addJournal,
        updateJournal,
        deleteJournal,
        requestReflectiveQuestions,
        requestJournalSummary,
        fetchInsights,
        toggleCompletedWellness,
        toggleSavedWellness,
        regenerateDailyPlan,
        updatePlanSettings,
        togglePlanItem,
        addCustomPlanItem,
        removePlanItem,
        sendChatMessage,
        resetChat,
        loadDemoSampleData,
        load30DaySampleData,
        wipePersonalData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
