/**
 * Pluggable JSON GET used by async filter options when `asyncOptions.url` is set.
 *
 * Host apps with auth (e.g. Admin Console ApiService) should call
 * `setDatatableFetcher` once at startup. Standalone installs fall back to
 * `fetch` with `credentials: "include"`.
 */

export type DatatableFetcher = (input: {
  url: string;
  method?: "get";
  params?: Record<string, unknown>;
}) => Promise<unknown>;

let fetcher: DatatableFetcher | null = null;

/** Override the default HTTP client (wire your app ApiService here). */
export function setDatatableFetcher(next: DatatableFetcher | null) {
  fetcher = next;
}

function buildUrl(url: string, params?: Record<string, unknown>): string {
  if (!params || Object.keys(params).length === 0) return url;
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    sp.set(key, String(value));
  }
  const qs = sp.toString();
  if (!qs) return url;
  return url.includes("?") ? `${url}&${qs}` : `${url}?${qs}`;
}

const defaultFetcher: DatatableFetcher = async ({ url, params }) => {
  const res = await fetch(buildUrl(url, params), {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(res.statusText || `Request failed (${res.status})`);
  }
  return res.json();
};

/** GET JSON for datatable internals (async filter options, etc.). */
export function datatableFetch(input: {
  url: string;
  method?: "get";
  params?: Record<string, unknown>;
}): Promise<unknown> {
  return (fetcher ?? defaultFetcher)(input);
}
