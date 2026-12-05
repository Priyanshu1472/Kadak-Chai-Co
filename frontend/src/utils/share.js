// Sharing a public story link.
// 1. Native share sheet (navigator.share) where the browser supports it.
// 2. Otherwise copy the link to the clipboard (with an older fallback for
//    browsers without the async Clipboard API).
// Only the story's public URL and its public caption are ever shared.

/** Absolute public URL of one story, e.g. https://site/stories/ananya-pune-k3x9q2 */
export function storyUrl(slug) {
  return new URL(`/stories/${encodeURIComponent(slug)}`, window.location.origin).href;
}

async function copyText(value) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Permission denied or not a secure context: try the older way below.
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

/**
 * Shares `url` and reports what happened:
 * 'shared' (native sheet completed), 'cancelled' (user closed the sheet),
 * 'copied' (link copied instead) or 'failed' (nothing worked).
 */
export async function shareLink({ url, title, text }) {
  const data = { title, text, url };
  const canUseNativeShare =
    typeof navigator.share === 'function' && (typeof navigator.canShare !== 'function' || navigator.canShare(data));

  if (canUseNativeShare) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
      // Any other error (e.g. not allowed): fall back to copying the link.
    }
  }
  return (await copyText(url)) ? 'copied' : 'failed';
}
