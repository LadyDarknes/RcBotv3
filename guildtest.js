// emojiUploaderSelf.js
const { Client } = require("discord.js-selfbot-v13");
const axios = require("axios");

const TOKEN    = process.env.TOKEN || "MTAyNDY4NTAxODA5MTYyMjQ1MA.GCwwo3.lNiaYTlfhjPLcYo0bgoCKVK2g4Nr83q5a9xQPM"; // güvenlik için ENV tercih et
const GUILD_ID = "1368261116865548359";                          // emoji atılacak sunucu

const client = new Client();

const EMOJIS = [
  { name: "mq",              url: "https://cdn.discordapp.com/emojis/951162540845592577.png" },
  { name: "sa",              url: "https://cdn.discordapp.com/emojis/951162639671775302.png" },
  { name: "rc26",            url: "https://cdn.discordapp.com/emojis/951162693220454400.png" },
  { name: "mka",             url: "https://cdn.discordapp.com/emojis/951162768386580510.png" },
  { name: "300iq",           url: "https://cdn.discordapp.com/emojis/951162828843286599.png" },
  { name: "rc27",            url: "https://cdn.discordapp.com/emojis/951162933390475344.png" },
  { name: "rc31",            url: "https://cdn.discordapp.com/emojis/951164987047555092.gif" },
  { name: "rc29",            url: "https://cdn.discordapp.com/emojis/951165073244688444.gif" },
  { name: "rc30",            url: "https://cdn.discordapp.com/emojis/951165193180815390.gif" },
   { name: "xd",              url: "https://cdn.discordapp.com/emojis/951165507690696784.png" },
  { name: "as",              url: "https://cdn.discordapp.com/emojis/951165766617681930.png" },
  { name: "hadieyw",         url: "https://cdn.discordapp.com/emojis/951165805528244244.png" },
  { name: "rc32_png",        url: "https://cdn.discordapp.com/emojis/951205889895964693.png" },
  { name: "rc33",            url: "https://cdn.discordapp.com/emojis/951206136277778463.png" },
  { name: "nah_2",           url: "https://cdn.discordapp.com/emojis/951206246894170152.png" },
  { name: "rc34",            url: "https://cdn.discordapp.com/emojis/951206569037668432.png" },
  { name: "rc35",            url: "https://cdn.discordapp.com/emojis/951206770200703006.png" },
  { name: "rc36",            url: "https://cdn.discordapp.com/emojis/951206866959085618.png" },
  { name: "rc32_gif",        url: "https://cdn.discordapp.com/emojis/953007554219347968.gif" },
  { name: "fb",              url: "https://cdn.discordapp.com/emojis/962742923777155126.png" },
  { name: "gs",              url: "https://cdn.discordapp.com/emojis/962742995243892826.png" },
  { name: "problemRc",       url: "https://cdn.discordapp.com/emojis/986453369629577236.png" },
  { name: "codeYea",         url: "https://cdn.discordapp.com/emojis/986454437444866079.gif" },
  { name: "catOke",          url: "https://cdn.discordapp.com/emojis/986454781600071710.png" },
  { name: "RageRC",          url: "https://cdn.discordapp.com/emojis/987037322145058836.png" },
  { name: "Monkeyrc",        url: "https://cdn.discordapp.com/emojis/987393082087600158.gif" },
  { name: "emoji876397",     url: "https://cdn.discordapp.com/emojis/993499773510352916.png" },
  { name: "lnk",             url: "https://cdn.discordapp.com/emojis/993499789343858771.png" },
  { name: "emoji_91",        url: "https://cdn.discordapp.com/emojis/1008745697023115334.png" },
  { name: "rcPepeLove",      url: "https://cdn.discordapp.com/emojis/1057795967463735308.png" },
  { name: "babyyoda",        url: "https://cdn.discordapp.com/emojis/1122867832129065001.png" },
  { name: "crosspeepo",      url: "https://cdn.discordapp.com/emojis/1122867835815874601.png" },
  { name: "hattip",          url: "https://cdn.discordapp.com/emojis/1122867838034657321.png" },
  { name: "aquacry",         url: "https://cdn.discordapp.com/emojis/1122868250796105782.png" },
  { name: "baka",            url: "https://cdn.discordapp.com/emojis/1122868254600331345.png" },
  { name: "Hehe",            url: "https://cdn.discordapp.com/emojis/1122868257221791745.png" },
  { name: "KannaWhat",       url: "https://cdn.discordapp.com/emojis/1122868260363317328.png" },
  { name: "lmao",            url: "https://cdn.discordapp.com/emojis/1122868261923586130.png" },
  { name: "Ryukosip",        url: "https://cdn.discordapp.com/emojis/1122868264607940619.png" },
  { name: "skullRC",         url: "https://cdn.discordapp.com/emojis/1174104821876400208.png" }
];


client.once("ready", async () => {
  console.log("✅  Giriş yapıldı:", client.user.tag);

  const guild = await client.guilds.fetch(GUILD_ID).catch(() => null);
  if (!guild) {
    console.error("⛔  Sunucu bulunamadı veya yetkin yok.");
    return process.exit(1);
  }

  let ok = 0, fail = 0;

  for (const { name, url } of EMOJIS) {
    try {
      const { data } = await axios.get(url, { responseType: "arraybuffer" });
      const buffer = Buffer.from(data);
      await guild.emojis.create(buffer, name);
      console.log("➕", name);
      ok++;
    } catch (e) {
      console.log("❌", name, "—", e.message);
      fail++;
    }
    await new Promise(r => setTimeout(r, 2000)); // 2 sn gecikme
  }

  console.log(`\n🏁  Tamamlandı → ${ok} başarılı, ${fail} hatalı`);
  process.exit(0);
});

client.login(TOKEN);
