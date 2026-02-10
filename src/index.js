#!/usr/bin/env node

/**
 * WhatsApp Keyword Watcher - Main Entry Point
 * Monitors WhatsApp groups for keywords and forwards matching messages
 */

require('dotenv').config();

const config = require('./config');
const { initializeClient, destroyClient } = require('./whatsappClient');
const { log } = require('./logger');
const { saveLastOnlineTimestamp } = require('./historyChecker');

/**
 * Main initialization function
 */
async function main() {
  try {
    // Validate environment
    if (!process.env.DEST_NUMBER) {
      log('error', 'DEST_NUMBER não configurado. Veja .env.example');
      process.exit(1);
    }

    if (config.monitoredGroups.length === 0) {
      log('warn', 'Nenhum grupo monitorado em config.js. Configure a lista monitoredGroups');
    }

    if (config.keywords.length === 0) {
      log('warn', 'Nenhuma palavra-chave em config.js. Configure a lista keywords');
    }

    log('info', '═══════════════════════════════════════════════');
    log('info', 'WhatsApp Keyword Watcher iniciado');
    log('info', `Versão Node.js: ${process.version}`);
    log('info', `Debug Mode: ${config.features.debugMode}`);
    log('info', '═══════════════════════════════════════════════');

    // Initialize WhatsApp client
    log('info', 'Inicializando cliente WhatsApp Web...');
    const client = initializeClient();

    // Initialize client
    log('info', 'Conectando ao WhatsApp Web (isso pode demorar 30-60s)...');
    await client.initialize();
    log('info', 'Cliente inicializado com sucesso');

    // Graceful shutdown handlers
    setupGracefulShutdown(client);

  } catch (error) {
    log('error', `Erro na inicialização: ${error?.message || error}`);
    if (config.features.debugMode) {
      console.error(error);
    }
    process.exit(1);
  }
}

/**
 * Setup graceful shutdown on SIGINT/SIGTERM
 * @param {Client} client - WhatsApp Web client
 */
function setupGracefulShutdown(client) {
  const signals = ['SIGINT', 'SIGTERM'];

  signals.forEach(signal => {
    process.on(signal, async () => {
      log('info', `\nRecebido ${signal}, encerrando gracefully...`);
      saveLastOnlineTimestamp();
      await destroyClient();
      log('info', 'Bot finalizado');
      process.exit(0);
    });
  });
}

// Run main function
main().catch(error => {
  log('error', `Erro fatal: ${error.message}`);
  process.exit(1);
});
