#!/usr/bin/env node

/**
 * Analisa mensagens passadas do grupo para verificar critérios
 */

require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');

const GROUP_ID = '120363321776393693@g.us'; // GOE DB - MILHAS

/**
 * Normalizar texto: remover acentos e converter para minúsculas
 */
function normalizeText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }
  
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
}

/**
 * Verificar se mensagem atende aos critérios
 */
function matchesCriteria(messageText) {
  const normalized = normalizeText(messageText);
  
  // 1. Deve conter "all"
  if (!normalized.includes('all')) {
    return false;
  }
  
  // 2. Deve conter pelo menos um de: c6, latam, livelo
  const secondaryTerms = ['c6', 'latam', 'livelo'];
  const hasSecondary = secondaryTerms.some(term => normalized.includes(term));
  
  if (!hasSecondary) {
    return false;
  }
  
  // Identificar qual termo foi encontrado
  const foundTerm = secondaryTerms.find(term => normalized.includes(term));
  const hasAccor = normalized.includes('accor');
  
  return {
    match: true,
    term: foundTerm,
    hasAccor: hasAccor,
    combination: hasAccor ? `all + accor + ${foundTerm}` : `all + ${foundTerm}`
  };
}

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

console.log('🔄 Conectando ao WhatsApp...\n');

client.on('ready', async () => {
  console.log('✅ Conectado!\n');

  try {
    const chat = await client.getChatById(GROUP_ID);
    console.log(`📱 Grupo: ${chat.name}`);
    console.log(`👥 Participantes: ${chat.participants ? chat.participants.length : 'N/A'}\n`);

    console.log('🔍 Buscando mensagens de JANEIRO/2026...\n');
    console.log('⏳ Isso pode demorar alguns minutos, aguarde...\n');

    // Buscar mensagens (até 1000)
    const messages = await chat.fetchMessages({ limit: 1000 });
    
    console.log(`📊 Total de mensagens encontradas: ${messages.length}\n`);

    // Filtrar apenas mensagens de texto de janeiro de 2026
    const janStart = new Date('2026-01-01T00:00:00');
    const janEnd = new Date('2026-01-31T23:59:59');
    
    const januaryMessages = messages.filter(msg => {
      if (msg.type !== 'chat' || !msg.body) return false;
      const msgDate = new Date(msg.timestamp * 1000);
      return msgDate >= janStart && msgDate <= janEnd;
    });

    console.log(`📅 Mensagens de Janeiro/2026: ${januaryMessages.length}\n`);

    // Filtrar mensagens que atendem aos critérios
    const matchingMessages = [];
    
    for (const msg of januaryMessages) {
      const result = matchesCriteria(msg.body);
      if (result && result.match) {
        const contact = await msg.getContact();
        matchingMessages.push({
          date: new Date(msg.timestamp * 1000),
          author: contact.pushname || contact.number,
          combination: result.combination,
          body: msg.body,
          msg: msg
        });
      }
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`🎯 RESULTADOS - Mensagens que atendem aos critérios:`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (matchingMessages.length === 0) {
      console.log('❌ Nenhuma mensagem encontrada em Janeiro/2026 que atenda aos critérios.\n');
    } else {
      console.log(`✅ ${matchingMessages.length} mensagem(ns) encontrada(s)!\n`);
      
      matchingMessages.forEach((item, index) => {
        console.log(`${index + 1}. ${item.date.toLocaleString('pt-BR')}`);
        console.log(`   Autor: ${item.author}`);
        console.log(`   Combinação: ${item.combination}`);
        console.log(`   Mensagem: ${item.body.substring(0, 150)}${item.body.length > 150 ? '...' : ''}`);
        console.log('');
      });
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  }

  await client.destroy();
  process.exit(0);
});

client.initialize();
