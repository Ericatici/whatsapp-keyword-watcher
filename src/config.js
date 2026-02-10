/**
 * Configuration module for WhatsApp Keyword Watcher
 * Contains keywords, group IDs, and monitoring settings
 */

module.exports = {
  // Keywords to monitor (case-insensitive, partial match)
  // CRITÉRIO ESPECIAL: Mensagens que contenham "all" E pelo menos um de: c6, latam, livelo
  // A palavra "accor" é opcional
  keywords: [
    'all' // Palavra obrigatória - será validada junto com os termos secundários
  ],
  
  // Termos secundários - pelo menos UM deve estar presente junto com "all"
  secondaryTerms: [
    'c6',
    'latam',
    'livelo', 
    'azul'
  ],
  
  // Termo opcional
  optionalTerms: [
    'accor'
  ],

  // WhatsApp group IDs to monitor
  // Format: 'XXXXXXXXXXXXX-XXXXXX@g.us' (obtido no primeira execução, veja README)
  monitoredGroups: [
    // ✅ GRUPO ATIVO - Sendo monitorado
    '120363321776393693@g.us', // GOE DB - MILHAS (637 participantes)
    
    // 📋 GRUPOS DISPONÍVEIS - Descomente para ativar
    // '120363423669735281@g.us', // Mentoria Érica - 01/2026 (3 participantes)
    // '120363143513584893@g.us', // Assinaturas Microsoft 365 (725 participantes)
    // '5511947957282-1632266658@g.us', // Uniformes Colégio CRM (244 participantes)
    // '120363400513467132@g.us', // Caçador de Cupom #103 (985 participantes)
    // '120363045352801640@g.us', // Alunos MMA T2✈️✈️ (193 participantes)
    // '120363323842283007@g.us', // GOE PRO DB - Sudeste (545 participantes)
    // '120363424137010997@g.us', // Networking Niv Agentes (127 participantes)
    // '120363405708147862@g.us', // Café da Tarde (6 participantes)
    // '120363047532210520@g.us', // Desapego Assunção - Sbc (148 participantes)
    // '120363042298814395@g.us', // Contas pagas 💸💵⛔️🧾 (2 participantes)
    // '5511981524711-1601941706@g.us', // Família buscapé (5 participantes)
    // '120363047300457285@g.us', // Escola Thomas Ribeiro Maia (2 participantes)
    // '120363402395348747@g.us', // Novidades e Atualizações 🗓️ (449 participantes)
    // '120363403439814149@g.us', // Novidades e Atualizações 🗓️ (1 participantes)
    // '120363175421142540@g.us', // E.C Vila Rica (36 participantes)
    // '120363311198169002@g.us', // MISSÃO GREEN CARD (30 participantes)
    // '120363333638387655@g.us', // 🚨 AVISOS MENTORIA MGC 🚨 (1 participantes)
    // '120363402083812682@g.us', // Grupo VIP Botocenter Metrópole (243 participantes)
    // '120363399978921426@g.us', // FIAP - SOAT (4 participantes)
    // '5511948477643-1506354731@g.us', // Fut Jerusa 🥅⚽🏃🏽‍♀ (49 participantes)
    // '120363121250912955@g.us', // FUTSAL AS TERÇAS 🚺⚽️ (21 participantes)
    // '120363401781234761@g.us', // Achadinhos e cupons da Shopee e MercadoLivre... (26 participantes)
    // '120363401531715403@g.us', // 11SOAT - FIAP (187 participantes)
    // '120363044842980864@g.us', // ADS FIAP EAD / 2022 (188 participantes)
    // '120363419341418720@g.us', // Mamães 1° Ano C ❤️ (12 participantes)
    // '5511989665588-1436400887@g.us', // Massocada ❤️ (9 participantes)
    // '120363423477474399@g.us', // #1 Milionários com imóveis (846 participantes)
    // '120363083307476291@g.us', // Informativo Vila Rica (154 participantes)
    // '5511992220907-1435618723@g.us', // Humildão/donas&Humilkids! (11 participantes)
    // '5511981524711-1430265593@g.us', // Derzies (12 participantes)
    // '120363318586038146@g.us', // GC (1 participantes)
    // '120363401051132332@g.us', // Receitas e Nota Fiscal (2 participantes)
    // '120363423919650122@g.us', // Amanda e Fernando #254 (383 participantes)
  ],

  // Anti-ban settings
  antiDetection: {
    // Random delay before forwarding message (ms)
    minDelay: 2000,
    maxDelay: 5000,

    // Disable typing indicators and presence
    disablePresence: true
  },

  // Feature flags
  features: {
    // Enable debug logging
    debugMode: process.env.DEBUG_MODE === 'true' || false,

    // Only forward text messages
    textOnlyMode: true,

    // Ignore bot's own messages
    ignoreOwnMessages: true
  },

  // Message forwarding settings
  forwarding: {
    // Include message timestamp in alert
    includeTimestamp: true,

    // Include author name in alert
    includeAuthor: true,

    // Max message length before truncation
    maxLength: 4096
  }
};
