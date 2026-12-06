const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanText(value, maxLength = 5000) {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, maxLength);
}

function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

function isValidOptionalUrl(url) {
  const cleaned = cleanText(url, 1000);
  if (!cleaned) return true;
  try {
    const parsed = new URL(cleaned);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidUuid(id) {
  return UUID_REGEX.test(String(id || '').trim());
}

function parseTechList(input) {
  if (Array.isArray(input)) {
    return input.map((item) => cleanText(item, 60)).filter(Boolean);
  }
  return cleanText(input, 1000)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateUuidParam(paramName = 'id') {
  return (req, res, next) => {
    if (!isValidUuid(req.params[paramName])) {
      return res.status(400).json({ error: `Invalid ${paramName} format.` });
    }
    next();
  };
}

module.exports = {
  cleanText,
  isValidEmail,
  isValidOptionalUrl,
  isValidUuid,
  parseTechList,
  validateUuidParam,
};
