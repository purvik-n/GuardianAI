import { createContext, useContext, useRef, useState, useCallback } from "react";

const LoadingContext = createContext(null);

export function LoadingProvider({ children }) {
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const slowTimerRef = useRef(null);
  const countRef = useRef(0); // in-flight request count

  const startLoading = useCallback(() => {
    countRef.current++;
    setActive(true);
    setProgress(0);

    // Phase 1: rush to 70% quickly
    let p = 0;
    const fast = setInterval(() => {
      p += 7;
      if (p >= 70) { clearInterval(fast); startSlow(); }
      else setProgress(p);
    }, 80);

    // Phase 2: crawl to 95%
    function startSlow() {
      clearInterval(slowTimerRef.current);
      let sp = 70;
      slowTimerRef.current = setInterval(() => {
        sp += 0.5;
        if (sp >= 95) clearInterval(slowTimerRef.current);
        else setProgress(sp);
      }, 300);
    }
  }, []);

  const stopLoading = useCallback(() => {
    countRef.current = Math.max(0, countRef.current - 1);
    if (countRef.current > 0) return; // other requests still pending
    clearInterval(slowTimerRef.current);
    setProgress(100);
    setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 300);
  }, []);

  return (
    <LoadingContext.Provider value={{ active, progress, startLoading, stopLoading }}>
      {children}
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  return useContext(LoadingContext);
}

/** Wraps fetch() to automatically start/stop the global loading bar */
export function useFetch() {
  const { startLoading, stopLoading } = useLoading();
  return useCallback(async (url, options) => {
    startLoading();
    try {
      const res = await fetch(url, options);
      return res;
    } finally {
      stopLoading();
    }
  }, [startLoading, stopLoading]);
}
