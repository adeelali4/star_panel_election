// Middleware to prevent redirect loops for cPanel hosting environments
const preventRedirectLoop = (req, res, next) => {
  // Handle cPanel-specific headers and redirects
  const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https' || req.headers['x-forwarded-ssl'] === 'on';
  
  // Skip redirect checks for API documentation and set appropriate headers
  if (req.path.startsWith('/api-docs')) {
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN', // Changed from DENY for cPanel compatibility
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
  }
  
  // Handle cPanel subdirectory deployments
  if (req.path === '/' && req.query.redirect) {
    return res.redirect(301, '/api-docs');
  }
  
  next();
};

module.exports = preventRedirectLoop;
