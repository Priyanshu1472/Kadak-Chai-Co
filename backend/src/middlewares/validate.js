// Validates part of the request (body, params or query) with a Zod schema.
// On success the parsed (cleaned) data replaces req.validated[part].
// On failure it responds 400 with one message per field.
import { AppError } from '../utils/AppError.js';

export function validate(schema, part = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] ?? '_';
        if (!fields[key]) fields[key] = issue.message;
      }
      return next(new AppError(400, 'Please check the highlighted fields.', { code: 'VALIDATION_ERROR', details: fields }));
    }
    req.validated = { ...req.validated, [part]: result.data };
    return next();
  };
}
