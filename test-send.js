#!/usr/bin/env node

/**
 * Script de teste - Envia a última mensagem do grupo para o número de destino
 */

require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');

const GROUP_ID = '120363321776393693@g.us'; // GOE DB - MILHAS
const DEST_NUMBER = '5511971417774@c.us'; // Seu WhatsApp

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

console.log('🔄 Conectando ao WhatsApp...\n');

client.on('ready', async () => {
  console.log('✅ Conectado!\n');

  try {
    // Buscar o grupo
    const chat = await client.getChatById(GROUP_ID);
    console.log(`📱 Grupo encontrado: ${chat.name}`);
    console.log(`👥 Participantes: ${chat.participants ? chat.participants.length : 'N/A'}\n`);
    
    // Buscar mensagens do grupo (buscar mais mensagens)
    console.log('🔍 Buscando últimas mensagens (aguarde 5 segundos)...\n');
    
    // Aguardar para garantir sincronização
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const messages = await chat.fetchMessages({ limit: 200 });
    
    // Filtrar apenas mensagens de texto (ignorar notificações de sistema)
    const textMessages = messages.filter(msg => 
      msg.type === 'chat' && 
      msg.body && 
      !msg.isStatus &&
      !msg.from.includes('status')
    );
    
    // Ordenar por timestamp (mais recente primeiro)
    textMessages.sort((a, b) => b.timestamp - a.timestamp);

    if (textMessages.length === 0) {
      console.log('❌ Nenhuma mensagem de texto encontrada no grupo.\n');
      await client.destroy();
      process.exit(0);
      return;
    }

    // Mostrar as últimas 5 mensagens para debug
    console.log('📋 ÚLTIMAS 5 MENSAGENS:\n');
    for (let i = 0; i < Math.min(5, textMessages.length); i++) {
      const msg = textMessages[i];
      const cont = await msg.getContact();
      const time = new Date(msg.timestamp * 1000).toLocaleString('pt-BR');
      console.log(`${i + 1}. ${time} - ${cont.pushname || cont.number}`);
      console.log(`   ${msg.body.substring(0, 80)}...\n`);
    }

    const lastMessage = textMessages[0];
    const contact = await lastMessage.getContact();
    const timestamp = new Date(lastMessage.timestamp * 1000).toLocaleString('pt-BR');

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📨 MENSAGEM QUE SERÁ ENVIADA:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`👤 Autor: ${contact.pushname || contact.number}`);
    console.log(`🕐 Data/Hora: ${timestamp}`);
    console.log(`💬 Mensagem: ${lastMessage.body.substring(0, 200)}${lastMessage.body.length > 200 ? '...' : ''}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Formatar mensagem de alerta
    const alertMessage = `🔔 *ALERTA DO GRUPO: ${chat.name}*\n\n` +
      `👤 *Autor:* ${contact.pushname || contact.number}\n` +
      `🕐 *Data/Hora:* ${timestamp}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `${lastMessage.body}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

    // Enviar para o número de destino - MESMA LÓGICA DO test-final.js
    console.log(`📤 Enviando para seu WhatsApp...\n`);
    
    try {
      // Garantir que o chat existe - IGUAL ao test-final.js
      const chats = await client.getChats();
      let myChat = chats.find(chat => chat.id._serialized === DEST_NUMBER);
      
      if (!myChat) {
        console.log('⚠️  Chat não encontrado, criando...\n');
        await client.sendMessage(DEST_NUMBER, 'Inicializando bot...');
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos como no test-final
        
        const chatsUpdated = await client.getChats();
        myChat = chatsUpdated.find(chat => chat.id._serialized === DEST_NUMBER);
      }
      
      if (myChat) {
        console.log(`✅ Chat encontrado: ${myChat.name || 'Você'}\n`);
      }
      
      const result = await client.sendMessage(DEST_NUMBER, alertMessage);
      
      console.log('✅ Enviado! ID:', result.id.id);
      console.log('   Timestamp:', result.timestamp);
      console.log('   Ack:', result.ack);
      console.log('\n🔍 VERIFIQUE SEU WHATSAPP AGORA!\n');
      
      // Aguardar antes de fechar - IGUAL ao test-final.js
      await new Promise(resolve => setTimeout(resolve, 5000));
      
    } catch (error) {
      console.error(`❌ Erro ao enviar: ${error.message}\n`);
    }

  } catch (error) {
    console.error('❌ Erro:', error.message);
  }

  await client.destroy();
  process.exit(0);
});

client.on('error', (error) => {
  console.error('❌ Erro do cliente:', error.message);
  process.exit(1);
});

client.initialize();
