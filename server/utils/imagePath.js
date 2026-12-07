// A post stores its photo as a path: /api/images/<id>
const PREFIX = "/api/images/";
const ID = /^[a-f\d]{24}$/i;

// Accepts a path or a bare id (the old format) and returns the id, or null.
function imageIdOf(value) {
  if (!value) return null;
  const text = String(value);
  const id = text.startsWith(PREFIX) ? text.slice(PREFIX.length) : text;
  return ID.test(id) ? id : null;
}

function toImagePath(value) {
  if (!value) return null;
  const id = imageIdOf(value);
  return id ? PREFIX + id : String(value);
}

module.exports = { imageIdOf, toImagePath };
