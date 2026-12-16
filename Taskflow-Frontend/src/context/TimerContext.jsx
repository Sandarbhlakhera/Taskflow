import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/api';
import { useAuth } from './AuthContext';

const Ctx = createContext(null);
export const useTimers = () => useContext(Ctx);

// performance.now() only moves forward and ignores changes to the computer's date, so it is safe for counting.
const stamp = (list) => list.map((e) => ({ ...e, receivedAt: performance.now() }));

export function TimerProvider({ children }) {
  const { user } = useAuth();
  const [timers, setTimers] = useState([]);   // the logged-in user's RUNNING and PAUSED timers, in every project

  const refresh = useCallback(async () => {
    try { setTimers(stamp(await api.activeTimers())); }
    catch { /* keep showing the last known timers; the next refresh will try again */ }
  }, []);

  useEffect(() => {
    if (!user) { setTimers([]); return undefined; }
    refresh();
    const every = setInterval(refresh, 60000);                       // corrects drift, for example after the laptop slept
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(every);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refresh);
    };
  }, [user?.id, refresh]);

  // Every action calls the API, then reloads the timers. Errors are thrown so the screen that clicked can show them.
  const run = (call) => async (...args) => { const result = await call(...args); await refresh(); return result; };

  const value = {
    timers,
    refresh,
    timerFor: (taskId) => timers.find((t) => t.taskId === taskId),   // my active timer on this task, if any
    start: run(api.startTimer),
    pause: run(api.pauseTimer),
    resume: run(api.resumeTimer),
    stop: run(api.stopTimer),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}