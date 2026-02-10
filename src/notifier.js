/**
 * Message notification and forwarding logic
 * Formats and sends alerts to private contact
 */

const config = require('./config');
const { getMatchingKeyword } = require('./messageFilter');
const { log } = require('./logger');

/**
 * Format message alert for forwarding
 * @param {Object} messageData - Extracted message data
 * @param {string} groupName - Group where message was found
 * @returns {string} - Formatted alert message
 */
function formatAlert(messageData, groupName) {
  let alert = '🔔 *Mensagem Detectada*\n\n';

  // Usar fallback se groupName for undefined
  const displayGroupName = groupName && groupName !== 'undefined' ? groupName : 'Grupo desconhecido';
  alert += `*Grupo:* ${displayGroupName}\n`;

  if (config.forwarding.includeAuthor && messageData.author) {
    // Extract name from author string (format: "Name @contact.us")
    const authorName = messageData.author.split('@')[0] || messageData.author;
    alert += `*Autor:* ${authorName}\n`;
  }

  if (config.forwarding.includeTimestamp && messageData.timestamp) {
    const timeStr = messageData.timestamp.toLocaleString('pt-BR');
    alert += `*Hora:* ${timeStr}\n`;
  }

  const matchingKeyword = getMatchingKeyword(messageData.body);
  if (matchingKeyword) {
    alert += `*Palavra-chave:* _${matchingKeyword}_\n`;
  }

  alert += '\n*Mensagem:*\n';
  alert += `\`\`\`\n${messageData.body}\n\`\`\``;

  return alert;
}

/**
 * Send formatted alert to destination contact
 * @param {Object} client - WhatsApp Web client
 * @param {Object} messageData - Extracted message data
 * @param {string} groupName - Group name
 * @returns {Promise<boolean>} - True if sent successfully
 */
async function sendAlert(client, messageData, groupName) {
  try {
    const alert = formatAlert(messageData, groupName);
    const destNumber = process.env.DEST_NUMBER;
    
    // LOG DETALHADO
    log('info', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    log('info', '🎯 OPORTUNIDADE DETECTADA!');
    log('info', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    log('info', `Grupo: ${groupName}`);
    log('info', `Autor: ${messageData.author || 'Desconhecido'}`);
    log('info', `Palavra-chave: ${getMatchingKeyword(messageData.body)}`);
    log('info', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // MESMA LÓGICA DO test-final.js que funcionou
    const chats = await client.getChats();
    let myChat = chats.find(chat => chat.id._serialized === destNumber);
    
    if (!myChat) {
      log('info', 'Criando chat de destino...');
      await client.sendMessage(destNumber, 'Inicializando bot...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const chatsUpdated = await client.getChats();
      myChat = chatsUpdated.find(chat => chat.id._serialized === destNumber);
    }
    
    if (myChat) {
      log('info', `Chat encontrado: ${myChat.name || 'Você'}`);
    }
    
    // Enviar alerta
    const result = await client.sendMessage(destNumber, alert);
    log('info', `✅ Alerta enviado! ID: ${result.id.id} | Ack: ${result.ack}`);
    
    return true;
  } catch (error) {
    log('error', `Erro ao enviar alerta: ${error.message}`);
    return false;
  }
}

/**
 * Send alert with random delay (anti-detection)
 * @param {Object} client - WhatsApp Web client
 * @param {Object} messageData - Extracted message data
 * @param {string} groupName - Group name
 * @returns {Promise<boolean>} - True if sent successfully
 */
async function sendAlertWithDelay(client, messageData, groupName) {
  try {
    // Calculate random delay
    const { minDelay, maxDelay } = config.antiDetection;
    const delay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;

    if (config.features.debugMode) {
      log('debug', `Aguardando ${delay}ms antes de enviar alerta...`);
    }

    // Wait before sending
    await new Promise(resolve => setTimeout(resolve, delay));

    return await sendAlert(client, messageData, groupName);

  } catch (error) {
    log('error', `Erro no envio com delay: ${error.message}`);
    return false;
  }
}

module.exports = {
  formatAlert,
  sendAlert,
  sendAlertWithDelay
};
