#!/usr/bin/env node

/**
 * Script auxiliar para listar todos os grupos do WhatsApp
 * Execute com: node list-groups.js
 */

require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');

const client = new Client({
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
    timeout: 0
  },
  authTimeoutMs: 0,
  qrMaxRetries: 5
});

console.log('🔍 Buscando grupos do WhatsApp...\n');

client.on('ready', async () => {
  console.log('✅ Conectado!\n');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('📋 SEUS GRUPOS DO WHATSAPP:');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const chats = await client.getChats();
  const groups = chats.filter(chat => chat.isGroup);

  if (groups.length === 0) {
    console.log('⚠️  Nenhum grupo encontrado.\n');
  } else {
    groups.forEach((group, index) => {
      console.log(`${index + 1}. ${group.name}`);
      console.log(`   ID: ${group.id._serialized}`);
      console.log(`   Participantes: ${group.participants ? group.participants.length : 'N/A'}\n`);
    });

    console.log('═══════════════════════════════════════════════════════════════');
    console.log('📝 COMO USAR:');
    console.log('═══════════════════════════════════════════════════════════════\n');
    console.log('1. Copie os IDs dos grupos que deseja monitorar');
    console.log('2. Abra o arquivo: src/config.js');
    console.log('3. Adicione os IDs no array monitoredGroups, exemplo:\n');
    console.log('   monitoredGroups: [');
    console.log(`     '${groups[0].id._serialized}',`);
    if (groups.length > 1) {
      console.log(`     '${groups[1].id._serialized}'`);
    }
    console.log('   ],\n');
  }

  await client.destroy();
  process.exit(0);
});

client.on('error', (error) => {
  console.error('❌ Erro:', error.message);
  process.exit(1);
});

client.initialize();
