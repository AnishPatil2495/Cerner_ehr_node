'use strict';

function isSessionValid(session) {
  if (!session || !session.accessToken || !session.tokenIssuedAt || !session.expiresIn) {
    return false;
  }
  const elapsed = (Date.now() - session.tokenIssuedAt) / 1000;
  return elapsed < session.expiresIn;
}

module.exports = { isSessionValid };
