import rateLimit from 'express-rate-limit';

// Limit chat messages to prevent API abuse
export const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15, // Limit each IP to 15 chat requests per minute
  message: {
    error: 'Too many requests. Please wait a minute before sending another message.'
  },
  standardHeaders: true, // Return rate limit info in standard headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  keyGenerator: (req) => {
    // Fallback to sessionId if present in request body, otherwise use IP
    return req.body.sessionId || req.ip;
  }
});

// General API rate limit
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // Limit general requests to 60 per minute
  message: {
    error: 'Too many requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});
