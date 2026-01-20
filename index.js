require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
} = require("@discordjs/voice");
const play = require("play-dl");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

const player = createAudioPlayer();

client.once("ready", () => {
  console.log(`🔥 Music Bot ready as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  // !play command
  if (message.content.startsWith("!play")) {
    const args = message.content.split(" ").slice(1).join(" ");
    if (!args) return message.reply("❌ Song name ya link de bhai");

    const voiceChannel = message.member.voice.channel;
    if (!voiceChannel)
      return message.reply("❌ Pehle voice channel join kar");

    const stream = await play.stream(args);
    const resource = createAudioResource(stream.stream, {
      inputType: stream.type,
    });

    const connection = joinVoiceChannel({
      channelId: voiceChannel.id,
      guildId: message.guild.id,
      adapterCreator: message.guild.voiceAdapterCreator,
    });

    connection.subscribe(player);
    player.play(resource);

    message.reply(`▶️ Playing: **${args}**`);
  }

  // !stop command
  if (message.content === "!stop") {
    player.stop();
    message.reply("⏹️ Music stopped");
  }
});

client.login(process.env.TOKEN);
