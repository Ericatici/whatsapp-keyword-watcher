# 🤖 WhatsApp Keyword Watcher

Automação completa para monitorar grupos do WhatsApp, detectar mensagens com palavras-chave configuráveis e encaminhar apenas as mensagens filtradas para um contato privado.

## ✨ Funcionalidades

- ✅ Conexão ao WhatsApp via WhatsApp Web (não oficial)
- ✅ Monitoramento de múltiplos grupos
- ✅ Filtro inteligente por palavras-chave (case-insensitive, sem acentos, match parcial)
- ✅ Reenvio automático para contato privado
- ✅ Logs estruturados
- ✅ Anti-detecção (delays aleatórios, sem interação no grupo)
- ✅ Reconexão automática
- ✅ Sem dependência de banco de dados

## 🛠️ Requisitos

- **Node.js** >= 20.0.0
- **npm** ou **yarn**
- **Conta WhatsApp** ativa (recomendado: conta secundária)
- **Navegador Chromium** (instalado automaticamente pelo Puppeteer)

## 📦 Instalação

### 1. Clone ou copie o projeto

```bash
cd whatsapp-keyword-watcher
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o `.env` com suas configurações:

```env
# Número de destino para receber alertas (formato: 5511999999999@c.us)
DEST_NUMBER=5511999999999@c.us

# Ativar logs de debug
DEBUG_MODE=true

# Nome da sessão (usado para persistência)
SESSION_NAME=whatsapp-session
```

### 4. Configure grupos e palavras-chave

Edite [src/config.js](src/config.js):

```javascript
// CRITÉRIO ESPECIAL: "all" + (c6 | latam | livelo | azul)
// "accor" é opcional
keywords: [
  'all'
],

secondaryTerms: [
  'c6',
  'latam',
  'livelo',
  'azul'
],

optionalTerms: [
  'accor'
],

// Adicione os IDs dos grupos a monitorar
monitoredGroups: [
  '120363022815140900-1234567890@g.us',
  // adicione mais grupos...
]
```

## 🚀 Como Usar

### Iniciar o bot

```bash
npm start
```

Ou para modo desenvolvimento com auto-reload:

```bash
npm run dev
```

### Primeira execução

Na primeira execução:

1. O terminal exibirá um **QR Code**
2. Abra o WhatsApp no seu telefone
3. Vá para **Configurações → Aparelhos conectados → Conectar um aparelho**
4. Escaneie o QR Code exibido no terminal
5. Aguarde a autenticação ser concluída

O bot estará pronto quando você ver a mensagem:
```
[timestamp] INFO ✅ WhatsApp Web conectado com sucesso
```

## 📍 Como Obter o ID do Grupo

O ID do grupo é necessário em `config.js`. Você pode obtê-lo de 2 formas:

### Método 1: Logs do Bot (Recomendado)

1. Execute o bot com `DEBUG_MODE=true` em `.env`
2. O bot listará os grupos monitorados ao conectar
3. Junte-se ao grupo desejado ou envie uma mensagem nele
4. O bot exibirá no console: `Detectado em: [GRUPO_ID]@g.us`
5. Copie o ID e adicione em `monitoredGroups`

### Método 2: Inspeção Manual

Você pode adicionar código temporário em [src/whatsappClient.js](src/whatsappClient.js) para listar todos os grupos:

```javascript
client.on(Events.CLIENT_READY, async () => {
  const chats = await client.getChats();
  chats.forEach(chat => {
    if (chat.isGroup) {
      console.log(`Grupo: ${chat.name} - ID: ${chat.id._serialized}`);
    }
  });
});
```

## ⚙️ Configurações Avançadas

### Anti-Detecção

Em [src/config.js](src/config.js), ajuste os delays aleatórios:

```javascript
antiDetection: {
  minDelay: 2000,    // Mínimo 2 segundos
  maxDelay: 5000,    // Máximo 5 segundos
  disablePresence: true
}
```

### Opções de Filtro

```javascript
features: {
  debugMode: true,           // Logs detalhados
  textOnlyMode: true,        // Apenas mensagens de texto
  ignoreOwnMessages: true    // Ignorar mensagens do bot
}
```

### Critério especial (ALL + parceiro)

O filtro está configurado para aceitar mensagens que contenham:

- a palavra **all** (case-insensitive, sem acentos)
- **pelo menos um** termo secundário: **c6**, **latam**, **livelo** ou **azul**
- **accor** é opcional e não é obrigatório

Isso permite encontrar variações como:

- "ALL + Livelo"
- "all accor c6"
- "All LATAM" (maiúsculas/minúsculas não importam)

## 📝 Formato de Alerta

As mensagens são reenviadas no seguinte formato:

```
🔔 *Mensagem Detectada*

*Grupo:* DevOps Alerts
*Autor:* João Silva
*Hora:* 05/02/2026 14:30:45
*Palavra-chave:* erro crítico

*Mensagem:*
```
Erro crítico detectado no servidor de produção
```
```

## 🛡️ Boas Práticas Anti-Bloqueio

O bot implementa várias medidas para evitar bloqueio:

✅ **Não responde no grupo** - Apenas encaminha via privado
✅ **Delays aleatórios** - Imita comportamento humano (2-5s)
✅ **Sem indicador de digitação** - Presença desativada
✅ **Apenas leitura** - Não reage a mensagens
✅ **Conta secundária** - Use uma segunda conta WhatsApp
✅ **Monitoramento passivo** - Sem spam ou flood

⚠️ **Aviso Importante:**

O WhatsApp Web não é oficialmente suportado para automação. Usar bots pode resultar:
- Bloqueio temporário ou permanente da conta
- Exclusão do WhatsApp
- Aviso de atividade suspeita

**Use por sua conta e risco!** Recomenda-se testar com conta secundária.

## 📊 Logs

Os logs são salvos em `logs/` com estrutura diária:

```
logs/
├── watcher-2026-02-05.log
├── watcher-2026-02-06.log
└── ...
```

Exemplo de log:
```
[2026-02-05T14:30:45.123Z] INFO   ✅ WhatsApp Web conectado com sucesso
[2026-02-05T14:35:22.456Z] INFO   🎯 Detectado: "erro crítico" em DevOps Alerts
[2026-02-05T14:35:25.789Z] INFO   Alerta enviado para 5511999999999@c.us
```

## 🔎 Análise histórica (mês anterior)

Para verificar se houve mensagens que atendem aos critérios no mês anterior, use:

```bash
node analyze-past.js
```

Observações:

- O script busca até **1000 mensagens** do grupo configurado.
- Ele filtra apenas mensagens de **janeiro/2026** (ajuste no script se necessário).
- Exibe apenas mensagens que cumpram o critério especial.

## 🔧 Troubleshooting

### "QR Code não aparece"
- Verifique se o terminal suporta UTF-8
- Tente aumentar o tamanho da janela do terminal
- Execute com `DEBUG_MODE=true` para mais detalhes

### "Timeout ao conectar"
- Verifique sua conexão com internet
- Feche outras abas/navegadores que usem WhatsApp Web
- Aguarde mais tempo na primeira conexão (pode levar 2-3 min)

### "Contato de destino não encontrado"
- Certifique-se de que o número em `DEST_NUMBER` existe em seus contatos
- Formato correto: `5511999999999@c.us` (sem espaços ou caracteres especiais)
- O número deve ter digitado na conversa privada pelo menos uma vez

### "Nenhuma mensagem detectada"
- Confirme que os IDs dos grupos estão corretos em `config.js`
- Teste enviando manualmente uma mensagem com uma palavra-chave no grupo
- Verifique se `DEBUG_MODE=true` para ver logs detalhados
- Confirme que as palavras-chave estão em `config.js`

### "Bot foi bloqueado/removido do grupo"
- Seu número foi identificado como suspeito
- Aguarde 24-48h antes de reentrar no grupo
- Use conta secundária
- Reduza a frequência de monitoramento
- Aumente os delays em `antiDetection`

## 📚 Estrutura do Projeto

```
whatsapp-keyword-watcher/
├── src/
│   ├── index.js              # Ponto de entrada
│   ├── config.js             # Configurações (grupos, keywords)
│   ├── whatsappClient.js     # Inicialização e eventos
│   ├── messageFilter.js      # Lógica de filtro
│   ├── notifier.js           # Formatação e envio
│   └── logger.js             # Sistema de logs
├── logs/                      # Arquivos de log
├── .env.example              # Exemplo de variáveis de ambiente
├── .gitignore               # Ignore files
├── package.json             # Dependências
└── README.md                # Este arquivo
```

## 🚀 Deploy

### Rodando em servidor Linux/VPS

```bash
# Instale Node.js 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone o projeto
git clone <seu-repo> whatsapp-watcher
cd whatsapp-watcher

# Instale dependências
npm ci --production

# Copie o .env
cp .env.example .env
# Edite o .env com suas configurações

# Execute com PM2 para manter o processo vivo
npm install -g pm2
pm2 start src/index.js --name whatsapp-watcher
pm2 startup
pm2 save
```

### Usando Docker (Opcional)

Você pode criar um `Dockerfile` para containerizar o bot:

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .

CMD ["npm", "start"]
```

## 🔐 Segurança

- ✅ Session armazenada localmente em `.wwebjs_auth/`
- ✅ Não armazena credenciais em código
- ✅ Use `.env` para dados sensíveis
- ✅ Adicione `.env` ao `.gitignore`
- ✅ Não compartilhe logs com números de telefone

## 📄 Licença

MIT

## 🤝 Contribuindo

Sinta-se livre para fazer fork, melhorar e enviar pull requests!

## ⚠️ Disclaimer

Este projeto é fornecido "como está". O autor não é responsável por:
- Bloqueios de conta no WhatsApp
- Perda de dados
- Uso indevido para fins ilícitos
- Violação dos termos de serviço do WhatsApp

Use com responsabilidade!

---

Desenvolvido com ❤️ para automação inteligente
