/**
 * Simple logging utility
 * Outputs structured logs to console and file
 */

const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '..', 'logs');

// Ensure logs directory exists
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Log message with timestamp and level
 * @param {string} level - Log level (info, error, debug, warn)
 * @param {string} message - Log message
 */
function log(level, message) {
  const timestamp = new Date().toISOString();
  const levelUpper = level.toUpperCase().padEnd(5);
  const logMessage = `[${timestamp}] ${levelUpper} ${message}`;

  // Console output with colors
  const colors = {
    info: '\x1b[36m',    // cyan
    error: '\x1b[31m',   // red
    warn: '\x1b[33m',    // yellow
    debug: '\x1b[35m',   // magenta
    reset: '\x1b[0m'
  };

  const color = colors[level] || colors.reset;
  console.log(`${color}${logMessage}${colors.reset}`);

  // File output (skip debug logs in production)
  if (level !== 'debug' || process.env.DEBUG_MODE === 'true') {
    const logFile = path.join(logsDir, `watcher-${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFile, logMessage + '\n', { encoding: 'utf8' });
  }
}

module.exports = {
  log
};
