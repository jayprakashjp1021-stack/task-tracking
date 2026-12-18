// Wraps a zod schema; replaces req.body with the parsed (trimmed/coerced) value.
module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return res.status(400).json({ error: details[0].message, details });
  }
  req.body = result.data;
  next();
};
