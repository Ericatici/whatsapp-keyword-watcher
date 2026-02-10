/**
 * WhatsApp Web client setup and event handlers
 * Manages connection, authentication, and message listeners
 */

const { Client, LocalAuth, Events } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const config = require('./config');
const { log } = require('./logger');
const messageFilter = require('./messageFilter');
const { sendAlertWithDelay } = require('./notifier');
const { checkMissedMessages } = require('./historyChecker');

let client = null;

/**
 * Initialize WhatsApp Web client
 * @returns {Client} - Configured WhatsApp Web client
 */
function initializeClient() {
  log('info', 'Criando cliente WhatsApp Web...');
  
  client = new Client({
    authStrategy: new LocalAuth({
      clientId: process.env.SESSION_NAME || 'whatsapp-session'
    }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-software-rasterizer',
        '--no-first-run',
        '--no-zygote'
      ],
      timeout: 60000
    },
    authTimeoutMs: 0, // Sem timeout
    protocolTimeout: 30000,
    qrMaxRetries: 5
  });

  log('info', 'Cliente criado, configurando event handlers...');
  setupEventHandlers(client);
  log('info', 'Event handlers configurados');
  return client;
}

/**
 * Setup event listeners for client
 * @param {Client} client - WhatsApp Web client
 */
function setupEventHandlers(client) {
  // Loading event
  client.on('loading_screen', (percent, message) => {
    log('info', `Carregando WhatsApp Web: ${percent}% - ${message}`);
  });

  // Remote session saved
  client.on('remote_session_saved', () => {
    log('info', 'Sessão salva remotamente');
  });

  // Authenticated event
  client.on('authenticated', () => {
    log('info', 'Autenticação bem-sucedida!');
  });

  // QR Code event - first login
  client.on(Events.QR_RECEIVED, (qr) => {
    log('info', '═══════════════════════════════════════════════');
    log('info', '📱 QR Code recebido - escaneie com seu WhatsApp:');
    log('info', '═══════════════════════════════════════════════');
    qrcode.generate(qr, { small: true });
    log('info', 'Aguardando escaneamento...');
  });

  // Client ready event
  client.on('ready', async () => {
    log('info', '✅ WhatsApp Web conectado com sucesso');
    log('info', `Monitorando ${config.monitoredGroups.length} grupo(s)`);
    logConfiguredKeywords();

    // Verificar mensagens perdidas enquanto o bot estava offline
    try {
      await checkMissedMessages(client);
    } catch (error) {
      log('error', `Erro ao verificar mensagens perdidas: ${error.message}`);
    }
  });

  // Alternative ready event
  client.on(Events.READY, () => {
    log('info', '✅ Cliente pronto!');
  });

  // Authentication failure
  client.on(Events.AUTHENTICATION_FAILURE, (error) => {
    log('error', `Falha na autenticação: ${error.message}`);
  });

  // Disconnection
  client.on(Events.DISCONNECTED, (reason) => {
    log('warn', `Desconectado: ${reason}`);
    // Auto-reconnect after 10 seconds
    setTimeout(() => {
      log('info', 'Tentando reconectar...');
      client.initialize();
    }, 10000);
  });

  // Message received event - main logic
  client.on(Events.MESSAGE_RECEIVED, async (message) => {
    try {
      // Get chat object
      const chat = await message.getChat();

      // Check if message is from monitored group
      if (!config.monitoredGroups.includes(chat.id._serialized)) {
        return;
      }

      // Check if message should be processed
      if (!messageFilter.shouldProcessMessage(message)) {
        if (config.features.debugMode && messageFilter.hasKeyword(message.body)) {
          log('debug', `Mensagem filtrada (tipo: ${message.type}): "${message.body.substring(0, 50)}..."`);
        }
        return;
      }

      // Extract message data
      const messageData = messageFilter.extractMessageData(message);

      // Usar chat.name com fallback para chat.id._serialized se undefined
      const chatName = (chat.name && chat.name !== 'undefined') ? chat.name : chat.id._serialized || 'Grupo desconhecido';
      log('info', `🎯 Detectado: "${message.body.substring(0, 60)}..." em ${chatName}`);

      // Send alert with delay (anti-detection)
      await sendAlertWithDelay(client, messageData, chatName);

    } catch (error) {
      log('error', `Erro ao processar mensagem: ${error.message}`);
    }
  });

  // Group join event
  client.on(Events.GROUP_JOIN, (notification) => {
    log('info', `Bot adicionado ao grupo: ${notification.chatName}`);
  });

  // Error handling
  client.on('error', (error) => {
    log('error', `Erro do cliente: ${error.message}`);
  });

  process.on('unhandledRejection', (error) => {
    log('error', `Promise rejection não tratado: ${error.message}`);
  });
}

/**
 * Log configured keywords to console
 */
function logConfiguredKeywords() {
  if (config.keywords.length > 0) {
    log('info', `Palavras-chave monitoradas (${config.keywords.length}): ${config.keywords.join(', ')}`);
  } else {
    log('warn', 'Nenhuma palavra-chave configurada em config.js');
  }
}

/**
 * Get client instance
 * @returns {Client|null} - Client instance
 */
function getClient() {
  return client;
}

/**
 * Destroy client connection
 */
async function destroyClient() {
  if (client) {
    await client.destroy();
    client = null;
    log('info', 'Cliente WhatsApp desconectado');
  }
}

module.exports = {
  initializeClient,
  getClient,
  destroyClient
};
