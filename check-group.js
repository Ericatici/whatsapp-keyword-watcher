#!/usr/bin/env node

/**
 * Verifica se o bot está no grupo e pode enviar mensagens
 */

require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');

const DEST_GROUP = '120363042298814395@g.us'; // Contas pagas

const client = new Client({
  authStrategy: new LocalAuth({
    clientId: process.env.SESSION_NAME || 'whatsapp-session'
  }),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    timeout: 0
  },
  authTimeoutMs: 0
});

console.log('🔄 Conectando...\n');

client.on('ready', async () => {
  console.log('✅ Conectado!\n');

  try {
    console.log('🔍 Verificando grupo Contas pagas...\n');
    
    const chat = await client.getChatById(DEST_GROUP);
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 INFORMAÇÕES DO GRUPO:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Nome: ${chat.name}`);
    console.log(`ID: ${chat.id._serialized}`);
    console.log(`É grupo: ${chat.isGroup}`);
    console.log(`Arquivado: ${chat.archived}`);
    console.log(`Silenciado: ${chat.isMuted}`);
    console.log(`Somente leitura: ${chat.isReadOnly}`);
    console.log(`Total de participantes: ${chat.participants ? chat.participants.length : 'N/A'}`);
    
    if (chat.participants) {
      const me = await client.getState();
      const myNumber = (await client.info).wid._serialized;
      console.log(`\n🤖 Meu número: ${myNumber}`);
      
      const iAmInGroup = chat.participants.some(p => p.id._serialized === myNumber);
      console.log(`Estou no grupo: ${iAmInGroup ? '✅ SIM' : '❌ NÃO'}`);
      
      if (iAmInGroup) {
        const myRole = chat.participants.find(p => p.id._serialized === myNumber);
        console.log(`Minha permissão: ${myRole.isAdmin ? '👑 ADMIN' : '👤 MEMBRO'}`);
      }
    }
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  }

  await client.destroy();
  process.exit(0);
});

client.on('error', (error) => {
  console.error('❌ Erro:', error.message);
  process.exit(1);
});

client.initialize();
