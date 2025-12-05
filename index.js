const { Client, GatewayIntentBits } = require("discord.js");
const cron = require("node-cron");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

// ================= CONFIG =================
const TOKEN = "PUT_YOUR_TOKEN_HERE";

// الكاتجوري
const CATEGORY_ID = "1446107459784802497";

// الرومات
const CHANNELS = {
  DISCORD: "1446107683978743969",
  DEV: "1446107687271268412",
  ACCOUNTS: "1446107691041947678",
  DESIGNS: "1446107694522957896",
  CURRENCY: "1446107697564094516",
  GAMES: "1446107701892354089",
  METHODS: "1446107705793056870",
  OTHER: "1446107716308439171",
};

// جميع رومات البيع
const SELL_CHANNELS = Object.values(CHANNELS);

// رابط الخط
const LINE_IMAGE =
  "https://media.discordapp.net/attachments/1446107946315546634/1446116947371622501/Untitled156_20250128203359.png";

// ================= ROLES =================
const ROLES = {
  TRUST: "1446107349755629671",
  SPECIAL: "1446107352775262330",
  MYTHIC: "1446107354281283706",
  MASTER: "1446107355732377660",
  PIRATE: "1446107357212971089",
  MIDDLE: "1446107358601285745",
  COAL: "PUT_COAL_ID",
  DESIGNER: "1446107361319063663",
  DEVELOPER: "PUT_DEV_ID",
  DEALER: "PUT_DEALER_ID",
};

// ================= ROLE PERMISSIONS =================
const ROLE_PERMISSIONS = {
  [ROLES.TRUST]: { allowText: ["ALL"], allowImages: ["ALL"] },

  [ROLES.SPECIAL]: {
    allowText: ["ALL"],
    denyText: ["برمجيات", "ديسكورد"],
    allowImages: ["ALL"],
    denyImages: ["برمجيات", "ديسكورد"],
  },

  [ROLES.MYTHIC]: {
    allowText: ["ALL"],
    denyText: ["تصاميم", "برمجيات"],
    allowImages: ["ALL"],
  },

  [ROLES.MASTER]: {
    allowText: ["ALL"],
    denyText: ["برمجيات", "تصاميم"],
    allowImages: ["حسابات", "أخرى"],
  },

  [ROLES.PIRATE]: {
    allowText: ["ALL"],
    denyText: ["تصاميم", "برمجيات"],
    allowImages: ["أخرى"],
  },

  [ROLES.MIDDLE]: {
    allowText: ["ALL"],
    denyText: ["تصاميم", "برمجيات"],
    allowImages: [],
  },

  [ROLES.COAL]: {
    allowText: ["ALL"],
    denyText: ["ديسكورد", "برمجيات", "تصاميم"],
    allowImages: [],
  },

  [ROLES.DESIGNER]: {
    allowText: ["تصاميم"],
    allowImages: ["تصاميم"],
  },

  [ROLES.DEVELOPER]: {
    allowText: ["برمجيات"],
    allowImages: ["برمجيات"],
  },

  [ROLES.DEALER]: {
    allowText: ["أخرى"],
    allowImages: ["أخرى"],
  },
};

// ================= READY =================
client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  client.user.setActivity("EngS", { type: 0 });
});

// ================= MESSAGE CONTROL =================
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const member = message.member;
  const channelName = message.channel.name;
  const hasImage = message.attachments.size > 0;
  let allowed = false;

  for (const role of member.roles.cache.values()) {
    const perm = ROLE_PERMISSIONS[role.id];
    if (!perm) continue;

    const textAllowed =
      perm.allowText.includes("ALL") ||
      perm.allowText.includes(channelName);

    const textDenied =
      perm.denyText && perm.denyText.includes(channelName);

    const imageAllowed =
      perm.allowImages &&
      (perm.allowImages.includes("ALL") ||
        perm.allowImages.includes(channelName));

    if (textAllowed && !textDenied) allowed = true;

    if (hasImage && !imageAllowed) allowed = false;
  }

  if (!allowed) {
    await message.delete().catch(() => {});
    return;
  }

  // ========= الخط =========
  if (SELL_CHANNELS.includes(message.channel.id)) {
    await message.channel.send({ files: [LINE_IMAGE] });
  }

  // ========= منع everyone =========
  if (message.mentions.everyone) {
    const rolesToRemove = Object.values(ROLES);
    for (const roleId of rolesToRemove) {
      if (member.roles.cache.has(roleId)) {
        await member.roles.remove(roleId);
      }
    }
    await message.reply("❌ تم سحب رتبتك بسبب منشن Everyone");
  }
});

// ================= HIDE MORNING =================
cron.schedule("0 6 * * *", async () => {
  const guilds = client.guilds.cache;

  guilds.forEach(async (guild) => {
    const category = guild.channels.cache.get(CATEGORY_ID);
    if (!category) return;

    category.children.cache.forEach(async (ch) => {
      await ch.permissionOverwrites.edit(guild.id, { ViewChannel: false });
    });
  });
});

// ================= SHOW AT 12 =================
cron.schedule("0 12 * * *", async () => {
  const guilds = client.guilds.cache;

  guilds.forEach(async (guild) => {
    const category = guild.channels.cache.get(CATEGORY_ID);
    if (!category) return;

    category.children.cache.forEach(async (ch) => {
      await ch.permissionOverwrites.edit(guild.id, { ViewChannel: true });
    });
  });
});

// ================= DELETE DAILY =================
cron.schedule("0 0 * * *", async () => {
  const guilds = client.guilds.cache;

  guilds.forEach(async (guild) => {
    const category = guild.channels.cache.get(CATEGORY_ID);
    if (!category) return;

    category.children.cache.forEach(async (ch) => {
      const msgs = await ch.messages.fetch({ limit: 100 });
      await ch.bulkDelete(msgs).catch(() => {});
    });
  });
});

// ================= LOGIN =================
client.login(TOKEN);
