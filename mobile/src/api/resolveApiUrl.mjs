function getUrlHost(url) {
  const match = url?.match(/^https?:\/\/(\[[^\]]+\]|[^/:?#]+)/i);
  return match?.[1].replace(/^\[|\]$/g, '').toLowerCase();
}

function getMetroHost(hostUri) {
  const match = hostUri?.match(/^\[([^\]]+)\](?::\d+)?$/)
    || hostUri?.match(/^([^:]+)(?::\d+)?$/);
  return match?.[1].toLowerCase();
}

function isLoopback(host) {
  return ['localhost', 'localhost.localdomain', '127.0.0.1', '::1', '0.0.0.0'].includes(host);
}

function isLanHost(host) {
  if (!host) return false;
  const octets = host.split('.').map(Number);
  if (octets.length === 4 && octets.every((octet) => Number.isInteger(octet) && octet >= 0 && octet <= 255)) {
    const [first, second] = octets;
    return first === 10
      || (first === 172 && second >= 16 && second <= 31)
      || (first === 192 && second === 168)
      || (first === 169 && second === 254)
      || first === 127;
  }
  return host.endsWith('.local') || host.startsWith('fe80:') || /^f[cd][0-9a-f]{2}:/i.test(host);
}

function replaceUrlHost(url, host) {
  const match = url.match(/^(https?:\/\/)(\[[^\]]+\]|[^/:?#]+)(.*)$/i);
  if (!match) return url;
  const formattedHost = host.includes(':') ? `[${host}]` : host;
  return `${match[1]}${formattedHost}${match[3]}`;
}

export function resolveApiUrl(url, hostUri, platform, isDevelopment) {
  const configuredHost = getUrlHost(url);
  const metroHost = getMetroHost(hostUri);
  if (url && configuredHost && !isLoopback(configuredHost)) return url.replace(/\/+$/, '');

  if (isLanHost(metroHost)) {
    const reachableUrl = url ? replaceUrlHost(url, metroHost) : `http://${metroHost}:5000/api`;
    return reachableUrl.replace(/\/+$/, '');
  }

  if (url) {
    if (platform === 'android' && isLoopback(configuredHost) && isDevelopment) {
      return replaceUrlHost(url, '10.0.2.2').replace(/\/+$/, '');
    }
    return url.replace(/\/+$/, '');
  }

  const fallbackHost = platform === 'android' && isDevelopment ? '10.0.2.2' : 'localhost';
  return `http://${fallbackHost}:5000/api`;
}
