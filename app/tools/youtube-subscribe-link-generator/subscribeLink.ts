const youtubeOrigin = 'https://www.youtube.com';
const youtubeHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const handlePattern = /^[\p{L}\p{M}\p{N}_.·-]+$/u;

function isHandle(value: string): boolean {
  return handlePattern.test(value) && /[\p{L}\p{N}]/u.test(value);
}

export function createSubscribeLink(input: string): string | null {
  const value = input.trim();
  const bareHandle = value.replace(/^@/, '');
  let channelPath: string;

  if (isHandle(bareHandle) && !youtubeHosts.has(bareHandle.toLowerCase())) {
    channelPath = '/@' + encodeURIComponent(bareHandle);
  } else {
    try {
      const url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value);
      if (!youtubeHosts.has(url.host) || url.username || url.password) return null;

      const [, first, second] = url.pathname.split('/');
      const handle = first.startsWith('@') ? decodeURIComponent(first.slice(1)) : '';
      if (isHandle(handle)) {
        channelPath = '/@' + encodeURIComponent(handle);
      } else if (first === 'channel' && /^UC[\w-]{22}$/.test(second ?? '')) {
        channelPath = '/channel/' + second;
      } else {
        const name = decodeURIComponent(second ?? '');
        if (!['c', 'user'].includes(first) || !handlePattern.test(name) || /^\.{1,2}$/.test(name)) {
          return null;
        }
        channelPath = '/' + first + '/' + encodeURIComponent(name);
      }
    } catch {
      return null;
    }
  }

  return youtubeOrigin + channelPath + '?sub_confirmation=1';
}
