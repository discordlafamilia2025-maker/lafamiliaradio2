const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus } = require('@discordjs/voice');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const RADIO_URL = 'https://ic1.smcdn.pl/2120-1.mp3'; // Radio ESKA 24/7
let connection;
let player;

client.once('ready', () => {
  console.log(`Bot online! Logged in as ${client.user.tag}`);
});

// Funkcja odtwarzania radia
async function playRadio() {
  if (!connection) return;
  const resource = createAudioResource(RADIO_URL);
  player.play(resource);
}

// Komenda !radio2
client.on('messageCreate', async message => {
  if (message.content === '!radio2') {
    const channel = message.member.voice.channel;
    if (!channel) return message.reply('Wejdź najpierw do kanału głosowego!');

    if (!connection) {
      connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: channel.guild.id,
        adapterCreator: channel.guild.voiceAdapterCreator,
        selfDeaf: false,
        preferredEncryptionModes: ['aead_aes256_gcm_rtpsize']
      });

      player = createAudioPlayer();
      connection.subscribe(player);

      // Restart radia przy błędach
      player.on('error', () => {
        console.log('Błąd odtwarzacza, restartuję radio...');
        playRadio();
      });

      // Restart radia po zakończeniu resource
      player.on(AudioPlayerStatus.Idle, () => {
        playRadio();
      });
    }

    playRadio();
    message.reply('Radio ESKA (bot 2) leci 24/7! 🎧');
  }

  if (message.content === '!stop2') {
    if (connection) {
      connection.destroy();
      connection = null;
      player = null;
      message.reply('Radio (bot 2) zatrzymane!');
    } else {
      message.reply('Brak aktywnego radia.');
    }
  }
});

// Token bota ustaw w Environment Variables na Render jako BOT_TOKEN
client.login(process.env.BOT_TOKEN);
