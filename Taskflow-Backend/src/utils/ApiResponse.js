export const success = (res, data = null, message = undefined, status = 200) =>
  res.status(status).json({ success: true, message, data });

export const created = (res, data, message = 'Created.') => success(res, data, message, 201);

export const paginated = (res, data, { page, limit, total }) =>
  res.json({ success: true, data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });