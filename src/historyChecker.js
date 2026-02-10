/**
 * History Checker - Verifica mensagens perdidas enquanto o bot estava offline
 * Salva timestamp de último online e busca mensagens desde então ao reiniciar
 */

const fs = require('fs');
const path = require('path');
const config = require('./config');
const { log } = require('./logger');
const messageFilter = require('./messageFilter');
const { sendAlertWithDelay } = require('./notifier');

const TIMESTAMP_FILE = path.join(__dirname, '..', '.last-online');

/**
 * Salvar timestamp de quando o bot ficou offline
 */
function saveLastOnlineTimestamp() {
  try {
    const now = Date.now().toString();
    fs.writeFileSync(TIMESTAMP_FILE, now, 'utf8');
    log('info', `Timestamp de desligamento salvo: ${new Date(parseInt(now)).toLocaleString('pt-BR')}`);
  } catch (error) {
    log('error', `Erro ao salvar timestamp: ${error.message}`);
  }
}

/**
 * Carregar timestamp de quando o bot ficou offline pela última vez
 * Se não existir, retorna 24h atrás como fallback
 * @returns {number} - Timestamp em ms
 */
function getLastOnlineTimestamp() {
  try {
    if (fs.existsSync(TIMESTAMP_FILE)) {
      const saved = fs.readFileSync(TIMESTAMP_FILE, 'utf8').trim();
      const ts = parseInt(saved);
      if (!isNaN(ts)) {
        log('info', `Último online: ${new Date(ts).toLocaleString('pt-BR')}`);
        return ts;
      }
    }
  } catch (error) {
    log('error', `Erro ao ler timestamp: ${error.message}`);
  }

  // Fallback: 24 horas atrás
  const fallback = Date.now() - (24 * 60 * 60 * 1000);
  log('info', `Sem timestamp salvo. Usando fallback: últimas 24h (${new Date(fallback).toLocaleString('pt-BR')})`);
  return fallback;
}

/**
 * Buscar e processar mensagens perdidas nos grupos monitorados
 * @param {Object} client - WhatsApp Web client
 */
async function checkMissedMessages(client) {
  const lastOnline = getLastOnlineTimestamp();
  const now = Date.now();
  const diffMinutes = Math.round((now - lastOnline) / 60000);

  log('info', '═══════════════════════════════════════════════');
  log('info', `🔍 Verificando mensagens perdidas (últimos ${diffMinutes} minutos)...`);
  log('info', '═══════════════════════════════════════════════');

  if (config.monitoredGroups.length === 0) {
    log('warn', 'Nenhum grupo configurado para verificar histórico');
    return;
  }

  let totalFound = 0;

  for (const groupId of config.monitoredGroups) {
    try {
      // Buscar o chat do grupo
      const chat = await client.getChatById(groupId);
      if (!chat) {
        log('warn', `Grupo não encontrado: ${groupId}`);
        continue;
      }

      log('info', `📂 Verificando grupo: ${chat.name || groupId}`);

      // Buscar mensagens recentes (limite alto para cobrir o período offline)
      // whatsapp-web.js retorna as mais recentes primeiro
      const messages = await chat.fetchMessages({ limit: 200 });

      if (!messages || messages.length === 0) {
        log('info', `  Nenhuma mensagem encontrada no grupo ${chat.name}`);
        continue;
      }

      log('info', `  ${messages.length} mensagens carregadas, filtrando por período...`);

      // Filtrar mensagens que chegaram enquanto o bot estava offline
      const missedMessages = messages.filter(msg => {
        const msgTimestamp = msg.timestamp * 1000; // converter para ms
        return msgTimestamp >= lastOnline && msgTimestamp <= now;
      });

      log('info', `  ${missedMessages.length} mensagens no período offline`);

      // Aplicar filtro de keywords nas mensagens perdidas
      for (const message of missedMessages) {
        if (!messageFilter.shouldProcessMessage(message)) {
          continue;
        }

        totalFound++;
        const messageData = messageFilter.extractMessageData(message);

        log('info', `  🎯 Mensagem perdida encontrada: "${message.body.substring(0, 60)}..."`);

        // Enviar alerta com indicação de que é mensagem recuperada
        await sendRecoveredAlert(client, messageData, chat.name);
      }

    } catch (error) {
      log('error', `Erro ao verificar grupo ${groupId}: ${error.message}`);
    }
  }

  log('info', '═══════════════════════════════════════════════');
  if (totalFound > 0) {
    log('info', `✅ ${totalFound} mensagem(ns) perdida(s) recuperada(s) e enviada(s)!`);
  } else {
    log('info', '✅ Nenhuma mensagem perdida encontrada no período offline.');
  }
  log('info', '═══════════════════════════════════════════════');

  // Salvar timestamp após verificação para que o próximo arranque
  // comece a partir daqui (evita reanalisar as últimas 24h em caso de crash)
  saveLastOnlineTimestamp();
}

/**
 * Enviar alerta de mensagem recuperada (com tag especial)
 * @param {Object} client - WhatsApp Web client
 * @param {Object} messageData - Dados da mensagem
 * @param {string} groupName - Nome do grupo
 */
async function sendRecoveredAlert(client, messageData, groupName) {
  // Adicionar indicador de mensagem recuperada ao body
  const originalBody = messageData.body;
  messageData.body = `⏪ [RECUPERADA - enviada enquanto bot estava offline]\n\n${originalBody}`;

  await sendAlertWithDelay(client, messageData, groupName);

  // Restaurar body original
  messageData.body = originalBody;
}

module.exports = {
  saveLastOnlineTimestamp,
  getLastOnlineTimestamp,
  checkMissedMessages
};
