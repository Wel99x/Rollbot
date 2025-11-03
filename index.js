// index.js
const { Client, GatewayIntentBits } = require('discord.js');
const axios = require('axios'); 
const express = require('express'); // Necesario para la función keepAlive en Render

// ====================================================================
// CONFIGURACIÓN IMPORTANTE
// ====================================================================

// ⚠️ 1. TOKEN DEL BOT
const BOT_TOKEN = 'MTQzNDkyNjUwNTM0NzI1NjMzMA.G5Wf_I.pmZQQamsiSCt7ZGpyt47EWj2dKd5r-YBqBe7kU'; 

// 2. URL de tu Apps Script (la URL de despliegue)
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxhI02Za1jFPCvaEdQepTvLUW2SD0MtcFSmtACw0FaKJLu2_7c6p_gTFOVeObhoEXEJ/exec';

// ====================================================================

// Función para mantener el bot activo 24/7 en plataformas gratuitas (como Render)
function keepAlive() {
  const app = express();
  
  // Crea un endpoint simple que Render pueda pingear
  app.get('/', (req, res) => {
    res.send('Bot Roll Diario está activo.');
  });

  // Render asigna el puerto en process.env.PORT
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor keep-alive iniciado en el puerto ${PORT}`);
  });
}

// Inicialización del Cliente de Discord
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent // CLAVE: Permite al bot leer el contenido del mensaje "!roll"
    ] 
});

client.on('ready', () => {
    console.log(`✅ Bot Roll Diario conectado como ${client.user.tag}!`);
    console.log(`Listo para recibir comandos !roll.`);
});

client.on('messageCreate', async message => {
    // 1. Filtros: Ignorar bots y mensajes que no empiecen por !roll
    if (message.author.bot || !message.content.toLowerCase().startsWith('!roll')) return;

    const userId = message.author.id; 
    
    // 2. Prepara la URL con el ID del usuario como parámetro
    const finalUrl = `${APPS_SCRIPT_URL}?user=${userId}`;

    try {
        // 3. Envía la petición GET a Google Apps Script
        // El script de Google procesará la tirada y enviará el resultado a Discord vía Webhook.
        await axios.get(finalUrl); 
        
        console.log(`Llamada exitosa para el usuario ${message.author.username}.`);

    } catch (error) {
        // Manejo de errores de conexión o fallos en el script
        console.error('❌ Error al llamar a Apps Script:', error.message);
        message.channel.send(`❌ ${message.author.username}, hubo un error al procesar tu tirada.`);
    }
});

// Arranca el servidor keep-alive antes de loguear el bot en Discord
keepAlive();

// Conecta el bot a Discord
client.login(BOT_TOKEN);
