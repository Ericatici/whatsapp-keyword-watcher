/**
 * Message filtering logic
 * Detects keywords in messages using case-insensitive partial matching
 */

const config = require('./config');

/**
 * Normalizar texto: remover acentos e converter para minúsculas
 * @param {string} text - Texto para normalizar
 * @returns {string} - Texto normalizado
 */
function normalizeText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }
  
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^a-z0-9\s]/g, ' '); // Remove caracteres especiais, mantém espaços
}

/**
 * Check if word exists as a complete word (not substring)
 * @param {string} text - Normalized text
 * @param {string} word - Word to find
 * @returns {boolean} - True if word exists as complete word
 */
function hasCompleteWord(text, word) {
  const regex = new RegExp(`\\b${word}\\b`);
  return regex.test(text);
}

/**
 * Check if message contains any monitored keywords
 * LÓGICA CUSTOMIZADA: "all" + (c6 OU latam OU livelo OU azul) + accor opcional
 * @param {string} messageText - The message text to check
 * @returns {boolean} - True if criteria is met
 */
function hasKeyword(messageText) {
  if (!messageText || typeof messageText !== 'string') {
    return false;
  }

  const normalizedText = normalizeText(messageText);

  // 1. Verificar se contém "all" como palavra completa (obrigatório)
  if (!hasCompleteWord(normalizedText, 'all')) {
    return false;
  }

  // 2. Verificar se contém pelo menos um dos termos secundários como palavra completa
  const hasSecondaryTerm = config.secondaryTerms.some(term => 
    hasCompleteWord(normalizedText, normalizeText(term))
  );

  return hasSecondaryTerm;
}

/**
 * Check if message should be processed
 * Filters: text-only, non-media, non-system messages
 * @param {Object} message - whatsapp-web.js message object
 * @returns {boolean} - True if message should be processed
 */
function shouldProcessMessage(message) {
  // Ignore if message is from self
  if (config.features.ignoreOwnMessages && message.fromMe) {
    return false;
  }

  // Ignore media messages
  if (message.hasMedia) {
    return false;
  }

  // Ignore system messages
  if (message.isStatus) {
    return false;
  }

  // Text-only mode: ignore non-text
  if (config.features.textOnlyMode && message.type !== 'chat') {
    return false;
  }

  // Check for keywords
  return hasKeyword(message.body);
}

/**
 * Extract relevant message data
 * @param {Object} message - whatsapp-web.js message object
 * @returns {Object} - Filtered message data
 */
function extractMessageData(message) {
  return {
    id: message.id,
    body: message.body.substring(0, config.forwarding.maxLength),
    author: message.author || 'Desconhecido',
    timestamp: new Date(message.timestamp * 1000),
    chatName: message.chatName || message.from,
    fromMe: message.fromMe,
    hasMedia: message.hasMedia,
    type: message.type
  };
}

/**
 * Get first matching keyword
 * @param {string} messageText - The message text
 * @returns {string|null} - First matching keyword
 */
function getMatchingKeyword(messageText) {
  if (!messageText || typeof messageText !== 'string') {
    return null;
  }

  const normalizedText = normalizeText(messageText);
  
  // Verificar qual termo secundário foi encontrado (usando word boundaries)
  const foundTerm = config.secondaryTerms.find(term => 
    hasCompleteWord(normalizedText, normalizeText(term))
  );
  
  if (foundTerm) {
    // Verificar se accor também está presente
    const hasAccor = hasCompleteWord(normalizedText, 'accor');
    if (hasAccor) {
      return `all + accor + ${foundTerm}`;
    }
    return `all + ${foundTerm}`;
  }

  return null;
}

module.exports = {
  hasKeyword,
  shouldProcessMessage,
  extractMessageData,
  getMatchingKeyword
};
