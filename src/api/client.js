async function request(method, path, body) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }

  if (res.status === 204) return null;
  return res.json();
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
  };
}

export const db = {
  entities: {
    Bracket: createEntityClient("brackets"),
    TournamentSettings: createEntityClient("settings"),
  },
};

export default db;
