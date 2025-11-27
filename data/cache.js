const { MessageList, UserList } = require('./data');
const { client } = require('../config/config');

class Guild {
    constructor(channels, totalMembers, onlineMembers, guildRoles, emojis, giconURL, guildCreatedAt, name) {
        this.channels = channels;
        this.totalMembers = totalMembers;
        this.onlineMembers = onlineMembers;
        this.guildRoles = guildRoles;
        this.emojis = emojis;
        this.giconURL = giconURL;
        this.guildCreatedAt = guildCreatedAt;
        this.name = name;
    }

    getOnlineMembersRate() { return ((this.onlineMembers / this.totalMembers) * 100).toFixed(1) + '%'; }
}

let targetGuild = null;
const c_Guild = { value: null };
function setTargetGuild(guild) { targetGuild = guild; }
function getTargetGuild() { return targetGuild; }

async function updateGuild() {
    if (!targetGuild) return;
    const channels = targetGuild.channels.cache.map(ch => `Kanal İsmi: ${ch.name} (kanal Tipi:${ch.type}) - Kanal İd: ${ch.id}`).join('\n');
    try { await targetGuild.members.fetch(); } catch(e){ console.error('updateGuild fetch members failed', e); }
    const totalMembers = targetGuild.memberCount;
    const onlineMembers = targetGuild.members.cache.filter(mem => !mem.user.bot && mem.presence && ['online','idle','dnd'].includes(mem.presence.status)).size;
    const guildRoles = targetGuild.roles.cache.filter(r => r.name !== '@everyone').map(r => `${r.name} (${r.id})`).join(', ') || 'Yok';
    const emojiArray = Array.from(targetGuild.emojis.cache.values());
    const shuffledEmojis = emojiArray.sort(() => Math.random() - 0.5);
    const emojis = shuffledEmojis.map(am => `,${am.toString()} (${(am.animated? 'Nitro gerekiyor.':'Nitro Gerektirmiyor.')})`).join(', ');
    const giconURL = targetGuild.iconURL ? targetGuild.iconURL({ size: 256 }) : null;
    const gts = Math.floor(targetGuild.createdTimestamp / 1000);
    const guildCreatedAt = `<t:${gts}:F>`;
    c_Guild.value = new Guild(channels, totalMembers, onlineMembers, guildRoles, emojis, giconURL, guildCreatedAt, targetGuild.name);
}

async function updateUsers() {
    if (!targetGuild) return;
    const now = new Date();
    for (const [userId, data] of UserList) {
        if (data.upDate && (now - data.upDate) < (2 * 60 * 1000)) continue;
        try {
            setTimeout(async () => {
                try {
                    const member = await targetGuild.members.fetch(userId);
                    UserList.set(userId, { member, upDate: new Date() });
                } catch (x) { console.info(`Kullanıcı ${userId} güncellenemedi:`, x); }
            }, 500);
        } catch (x) { console.info(`Kullanıcı ${userId} güncellenemedi çünkü:`, x); }
    }
}

function getUserListString() {
    if (!UserList || UserList.size === 0) return "User listesi boş.";
    let result = "";
    for (const [userId, data] of UserList) {
        const username = data.member?.user?.tag || "Bilinmiyor";
        const joinedAt = data.member?.joinedAt ? `<t:${Math.floor(data.member.joinedAt.getTime() / 1000)}:F>` : "Bilinmiyor";
        const lastUpdate = data.upDate ? `<t:${Math.floor(data.upDate.getTime() / 1000)}:R>` : "Bilinmiyor";
        result += `**Kullanıcı:** ${username} (ID: ${userId})\n`;
        result += `**Sunucuya Katılma:** ${joinedAt}\n`;
        result += `**Cache Güncelleme:** ${lastUpdate}\n`;
        result += `----------------------\n`;
    }
    return result;
}

async function initializeCache(guildId = "1368261116865548359") {
    if (!client.isReady()) await new Promise(resolve => client.once('ready', resolve));
    if (!targetGuild) targetGuild = await client.guilds.fetch(guildId).catch(() => null);
    await updateGuild();
    setInterval(async () => { await updateGuild(); await updateUsers(); }, (2 * 60 * 1000));
    setInterval(() => { UserList.clear(); }, (1 * 24 * 60 * 60 * 1000));
}

module.exports = { c_Guild, targetGuild, setTargetGuild, getTargetGuild, getUserListString, default: initializeCache };
