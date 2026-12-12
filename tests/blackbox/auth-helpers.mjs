/**
 * Helper blackbox untuk alur Auth.js berbasis HTTP murni (tanpa browser).
 */
export class CookieJar {
  #cookies = new Map();

  absorb(response) {
    const setCookies = response.headers.getSetCookie?.() ?? [];
    for (const raw of setCookies) {
      const pair = raw.split(";")[0];
      const separator = pair.indexOf("=");
      if (separator <= 0) continue;

      const name = pair.slice(0, separator).trim();
      const value = pair.slice(separator + 1).trim();

      if (value === "") {
        this.#cookies.delete(name);
      } else {
        this.#cookies.set(name, value);
      }
    }
    return this;
  }

  header() {
    return [...this.#cookies.entries()]
      .map(([name, value]) => `${name}=${value}`)
      .join("; ");
  }

  has(name) {
    return this.#cookies.has(name);
  }
}

export async function request(baseUrl, path, { jar, headers, ...init } = {}) {
  const finalHeaders = new Headers(headers);
  if (jar) {
    const cookie = jar.header();
    if (cookie) finalHeaders.set("cookie", cookie);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    redirect: "manual",
    ...init,
    headers: finalHeaders,
  });

  if (jar) jar.absorb(response);
  return response;
}

export async function getSession(baseUrl, jar) {
  const response = await request(baseUrl, "/api/auth/session", { jar });
  const session = await response.json();
  return { response, session };
}

export async function signInWithCredentials(
  baseUrl,
  { email, password, callbackUrl = `${baseUrl}/admin` },
) {
  const jar = new CookieJar();
  const csrfResponse = await request(baseUrl, "/api/auth/csrf", { jar });
  const { csrfToken } = await csrfResponse.json();

  const response = await request(baseUrl, "/api/auth/callback/credentials", {
    jar,
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "X-Auth-Return-Redirect": "1",
    },
    body: new URLSearchParams({ csrfToken, email, password, callbackUrl }),
  });

  const data = await response.json().catch(() => ({}));
  return { jar, response, data };
}

export async function signOutWithJar(baseUrl, jar, callbackUrl = `${baseUrl}/login`) {
  const csrfResponse = await request(baseUrl, "/api/auth/csrf", { jar });
  const { csrfToken } = await csrfResponse.json();

  return request(baseUrl, "/api/auth/signout", {
    jar,
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "X-Auth-Return-Redirect": "1",
    },
    body: new URLSearchParams({ csrfToken, callbackUrl }),
  });
}
