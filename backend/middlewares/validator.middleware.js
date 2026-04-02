const validateBody = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: error.details[0].message });
  req.body = value;
  next();
};

const validateParams = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.params);
  if (error)
    return res
      .status(400)
      .json({ success: false, message: "Invalid ID format" });
  next();
};

export default { validateBody, validateParams };
