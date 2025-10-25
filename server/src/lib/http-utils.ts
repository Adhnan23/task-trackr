export const ok = (c: any, data: unknown, status = 200) => c.json(data, status);

export const notFound = (c: any, entity = "Resource") =>
  c.json({ error: `${entity} not found` }, 404);
