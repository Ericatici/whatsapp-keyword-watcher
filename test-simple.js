#!/usr/bin/env node

/**
 * Teste simples - Apenas envia uma mensagem curta
 */

require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');

const MY_NUMBER = '5511971417774@c.us'; // Suas próprias mensagens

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
    const testMessage = `🤖 TESTE BOT - ${new Date().toLocaleString('pt-BR')}`;
    
    console.log(`📤 Enviando para suas "Minhas Mensagens"...\n`);
    console.log(`Mensagem: ${testMessage}\n`);
    
    const result = await client.sendMessage(MY_NUMBER, testMessage);
    
    console.log('✅ Enviado! ID da mensagem:', result.id.id);
    console.log('\n🔍 Verifique em "Minhas Mensagens" / "Eu" no WhatsApp!\n');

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
