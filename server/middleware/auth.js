// TEMPORARY: Bypass auth for development
function requireAuth(req, res, next) {
  // Always set admin user for development
  req.session.userId = 1;
  req.session.user = { id: 1, username: 'admin', displayName: 'Admin User' };
  next();
}

module.exports = { requireAuth };
