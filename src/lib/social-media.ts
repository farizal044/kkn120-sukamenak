export type SocialMediaPlatform = "Instagram" | "YouTube" | "TikTok";

export type SocialMediaLinkDetails = {
  platform: SocialMediaPlatform;
  embedUrl: string | null;
};

const SOCIAL_MEDIA_HOSTS: Record<string, SocialMediaPlatform> = {
  "instagram.com": "Instagram",
  "www.instagram.com": "Instagram",
  "m.instagram.com": "Instagram",
  "youtube.com": "YouTube",
  "www.youtube.com": "YouTube",
  "m.youtube.com": "YouTube",
  "youtu.be": "YouTube",
  "tiktok.com": "TikTok",
  "www.tiktok.com": "TikTok",
  "m.tiktok.com": "TikTok",
  "vm.tiktok.com": "TikTok",
  "vt.tiktok.com": "TikTok",
};

function getSocialMediaUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      (url.port && url.port !== "443")
    ) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

function getPlatform(hostname: string): SocialMediaPlatform | null {
  return SOCIAL_MEDIA_HOSTS[hostname] ?? null;
}

export function isSupportedSocialMediaUrl(value: string): boolean {
  const url = getSocialMediaUrl(value);
  return Boolean(url && getPlatform(url.hostname));
}

export function getSocialMediaLinkDetails(
  value: string,
): SocialMediaLinkDetails | null {
  const url = getSocialMediaUrl(value);
  if (!url) return null;

  const platform = getPlatform(url.hostname);
  if (!platform) return null;

  let embedUrl: string | null = null;

  if (platform === "YouTube") {
    const videoId =
      url.hostname === "youtu.be"
        ? url.pathname.split("/").filter(Boolean)[0]
        : url.searchParams.get("v") ??
          url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
    if (videoId && /^[\w-]{11}$/.test(videoId)) {
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
    }
  } else if (platform === "Instagram") {
    const post = url.pathname.match(/^\/(p|reel|tv)\/([\w-]+)/);
    if (post) {
      embedUrl = `https://www.instagram.com/${post[1]}/${post[2]}/embed/`;
    }
  } else if (platform === "TikTok") {
    const videoId = url.pathname.match(/\/video\/(\d+)/)?.[1];
    if (videoId) {
      embedUrl = `https://www.tiktok.com/player/v1/${videoId}`;
    }
  }

  return { platform, embedUrl };
}
