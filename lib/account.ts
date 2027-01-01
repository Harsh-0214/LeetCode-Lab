// Two people can use the same browser. Everything saved here is kept apart by account.
// The layout writes the signed-in id on <html data-user>, so it is known before anything is read.
export const account = () => (typeof document === "undefined" ? "" : (document.documentElement.dataset.user ?? ""));

/** The storage key for this account. Without an account the plain key is used. */
export const own = (key: string) => {
  const user = account();
  if (!user) return key;
  adopt(user);
  return `u:${user}:${key}`;
};

/** Headers for calls that save, so a tab left open from another account is refused. */
export const as = (): Record<string, string> => ({ "X-Account": account() });

let adopted = false;
/** Drafts and ticks made before signing in move to the account. (Progress is merged in store.ts.) */
function adopt(user: string) {
  if (adopted) return;
  adopted = true;
  try {
    for (const k of Object.keys(localStorage)) {
      if (!/^ll:(code|task|ready):/.test(k)) continue;
      const to = `u:${user}:${k}`;
      if (localStorage.getItem(to) === null) localStorage.setItem(to, localStorage.getItem(k)!);
      localStorage.removeItem(k);
    }
  } catch {
    /* storage is full or blocked */
  }
}
