async function request(method, path, body, { auth = true } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = await res.json();
      message = data.error || message;
    } catch {
      message = (await res.text()) || message;
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function createEntityClient(resource) {
  return {
    list(sort) {
      const params = new URLSearchParams();
      if (sort) params.set("sort", sort);
      const qs = params.toString();
      return request("GET", `/${resource}${qs ? `?${qs}` : ""}`);
    },

    filter(where, sort) {
      const params = new URLSearchParams();
      if (where && Object.keys(where).length > 0) {
        params.set("where", JSON.stringify(where));
      }
      if (sort) params.set("sort", sort);
      return request("GET", `/${resource}?${params}`);
    },

    get(id) {
      return request("GET", `/${resource}/${id}`);
    },

    create(data) {
      return request("POST", `/${resource}`, data);
    },

    update(id, data) {
      return request("PATCH", `/${resource}/${id}`, data);
    },

    delete(id) {
      return request("DELETE", `/${resource}/${id}`);
    },
  };
}

export const authApi = {
  register: (data) => request("POST", "/auth/register", data),
  login: (data) => request("POST", "/auth/login", data),
  logout: () => request("POST", "/auth/logout"),
  me: () => request("GET", "/auth/me"),
  config: () => request("GET", "/auth/config", null, { auth: false }),
  googleLogin: () => {
    window.location.href = "/api/auth/google";
  },
};

export const db = {
  entities: {
    Bracket: {
      ...createEntityClient("brackets"),
      mine(sort) {
        const params = new URLSearchParams();
        if (sort) params.set("sort", sort);
        const qs = params.toString();
        return request("GET", `/brackets/mine${qs ? `?${qs}` : ""}`);
      },
    },
    TournamentSettings: {
      ...createEntityClient("settings"),
      public() {
        return request("GET", "/settings/public", null, { auth: false });
      },
    },
  },
  admin: {
    recalculateScores: () => request("POST", "/admin/recalculate-scores"),
    lockAllSubmitted: () => request("POST", "/admin/lock-all-submitted"),
  },
};

export default db;
