function requireLogin(req, res, next) {
    // Check if the user session exists
    if (req.session.user) {
        return next(); // User is logged in, proceed to the requested route
    }
    
    // If it's an API request, send a JSON error
    if (req.originalUrl.startsWith('/api')) {
        return res.status(401).json({ error: 'Please login to continue.' });
    }
    
    // If it's a regular page request, redirect to login
    res.redirect('/login.html?msg=' + encodeURIComponent('Please login to continue.'));
}

module.exports = { requireLogin };