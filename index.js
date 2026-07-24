const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, REST, Routes, SlashCommandBuilder } = require('discord.js')

const TOKEN = process.env.TOKEN
const CLIENT_ID = process.env.CLIENT_ID
const GUILD_ID = process.env.GUILD_ID
const CHANNEL_ID = process.env.CHANNEL_ID
const ROLE_ID = process.env.ROLE_JOUEUR_CLUTCH_TOUR

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
})

async function registerCommands() {
  const commands = [
    new SlashCommandBuilder()
      .setName('setup')
      .setDescription('Poste le message d\'inscription Clutch Tour')
      .toJSON()
  ]
  const rest = new REST({ version: '10' }).setToken(TOKEN)
  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands })
  console.log('Commande /setup enregistree')
}

client.on('ready', async () => {
  console.log(`Bot connecte : ${client.user.tag}`)
  await registerCommands()
})

client.on('interactionCreate', async interaction => {

  if (interaction.isChatInputCommand() && interaction.commandName === 'setup') {
    const channel = await client.channels.fetch(CHANNEL_ID)

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('rejoindre_clutch_tour')
        .setLabel('🐝 Rejoindre le Clutch Tour')
        .setStyle(ButtonStyle.Success)
    )

    await channel.send({
      content: '🏆 **Le Clutch Tour arrive sur Shortcut !**\n\nLe Crédit Agricole organise un tournoi Fortnite ouvert à toute la communauté.\n\nClique sur le bouton ci-dessous pour obtenir le rôle Clutch Tour et suivre toutes les informations liées au tournoi. 👇',
      components: [row]
    })

    await interaction.reply({ content: '✅ Message posté !', ephemeral: true })
  }

  if (interaction.isButton() && interaction.customId === 'rejoindre_clutch_tour') {
    const member = interaction.member

    try {
      if (member.roles.cache.has(ROLE_ID)) {
        return await interaction.reply({
          content: '✅ Tu as deja le role Joueur Clutch Tour !',
          ephemeral: true
        })
      }

      await member.roles.add(ROLE_ID)

      await interaction.reply({
        content: '🐝 Bienvenue dans le Clutch Tour ! Tu as maintenant acces a tous les canaux dedies.',
        ephemeral: true
      })

    } catch (error) {
      console.error('Erreur lors de l\'ajout du role:', error)
      await interaction.reply({
        content: '❌ Une erreur est survenue. Contacte un administrateur.',
        ephemeral: true
      })
    }
  }
})

client.login(TOKEN)
