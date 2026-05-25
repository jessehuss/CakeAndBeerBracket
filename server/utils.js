export function applyFilter(items, where) {
  if (!where || Object.keys(where).length === 0) return items;
  return items.filter((item) =>
    Object.entries(where).every(([key, value]) => item[key] === value)
  );
}

export function applySort(items, sort) {
  if (!sort) return items;
  const desc = sort.startsWith("-");
  const field = desc ? sort.slice(1) : sort;
  return [...items].sort((a, b) => {
    const av = a[field] ?? "";
    const bv = b[field] ?? "";
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

export function parseWhere(req) {
  if (!req.query.where) return {};
  try {
    return JSON.parse(req.query.where);
  } catch {
    return {};
  }
}

export function publicBracket(bracket) {
  const { participant_email, user_id, ...rest } = bracket;
  return rest;
}
