/** Keeps the screen on while an element is shown, where the browser supports it. */
export function keepAwake(): () => void {
  let lock: WakeLockSentinel | undefined;
  let stopped = false;

  async function request() {
    if (stopped || document.visibilityState !== 'visible') return;
    try {
      const next = await navigator.wakeLock?.request('screen');
      if (stopped) void next?.release();
      else lock = next;
    } catch {
      // Not allowed, for example in battery saving mode.
    }
  }

  void request();
  document.addEventListener('visibilitychange', request);
  return () => {
    stopped = true;
    document.removeEventListener('visibilitychange', request);
    void lock?.release();
  };
}
