#!/usr/bin/env node

/**
 * Teste final - Força abertura do chat antes de enviar
 */

require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');

const MY_NUMBER = '5511971417774@c.us';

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
    console.log('📱 Buscando seu contato...\n');
    
    // Método 1: Tentar obter o chat
    const chats = await client.getChats();
    let myChat = chats.find(chat => chat.id._serialized === MY_NUMBER);
    
    if (!myChat) {
      console.log('⚠️  Chat não encontrado, criando novo...\n');
      // Forçar criação do chat
      await client.sendMessage(MY_NUMBER, 'Inicializando bot...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const chatsUpdated = await client.getChats();
      myChat = chatsUpdated.find(chat => chat.id._serialized === MY_NUMBER);
    }
    
    if (myChat) {
      console.log(`✅ Chat encontrado: ${myChat.name || 'Você'}\n`);
    }
    
    const testMessage = `🤖 TESTE FINAL - ${new Date().toLocaleTimeString('pt-BR')}\n\nSe você está vendo isso, o bot está funcionando! 🎉`;
    
    console.log('📤 Enviando mensagem de teste...\n');
    
    const result = await client.sendMessage(MY_NUMBER, testMessage);
    
    console.log('✅ Enviado! ID:', result.id.id);
    console.log('   Timestamp:', result.timestamp);
    console.log('   Ack:', result.ack);
    console.log('\n🔍 VERIFIQUE SEU WHATSAPP AGORA!\n');
    console.log('   Procure em: Conversas > "Você" ou "Minhas Mensagens"\n');
    
    // Aguardar um pouco antes de fechar
    await new Promise(resolve => setTimeout(resolve, 5000));

  } catch (error) {
    console.error('❌ Erro:', error);
  }

  await client.destroy();
  process.exit(0);
});

client.initialize();
