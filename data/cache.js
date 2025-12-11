const { UserList } = require('./data.js'); /*** LiteSpeed'den 10x hızlı cachelendirme sistemi ***/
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

    getOnlineMembersRate() {
        return ((this.onlineMembers / this.totalMembers) * 100).toFixed(1) + '%';
    }
}
let targetGuild = null;
const c_Guild = { value: null }  
function setTargetGuild(guild) {
    targetGuild = guild;
} 
function getTargetGuild() {
    return targetGuild;
}
async function updateGuild() {
    if (!targetGuild)
        return;

    const channels = targetGuild.channels.cache.map(
        (channel) => `Kanal İsmi: ${channel.name} (kanal Tipi:${channel.type}) - Kanal İd: ${channel.id}`
    ).join('\n');

    await targetGuild.members.fetch();

    const totalMembers = targetGuild.memberCount;
    const onlineMembers = targetGuild.members.cache.filter(
        memeeee =>
            !memeeee.user.bot &&
            memeeee.presence &&
            ['online', 'idle', 'dnd'].includes(memeeee.presence.status)
    ).size;

    const guildRoles = targetGuild.roles.cache
        .filter(role => role.name !== '@everyone')
        .map(role => `${role.name} (${role.id})`)
        .join(', ') || 'Yok';

    // Randomize emojis to prevent AI loop
    const emojiArray = Array.from(targetGuild.emojis.cache.values());
    const shuffledEmojis = emojiArray.sort(() => Math.random() - 0.5);
    
    const emojis = shuffledEmojis.map(am => {
        if(am.animated) return;
        const typ = am.animated ? "Nitro gerekiyor." : "Nitro Gerektirmiyor. Kesinlikle kullan.";
        return `,${am.toString()} (${typ})`;
    }).join(', ');

    const giconURL = targetGuild.iconURL({ size: 256 });
    const gts = Math.floor(targetGuild.createdTimestamp / 1000);
    const guildCreatedAt = `<t:${gts}:F>`;
    c_Guild.value = new Guild(
        channels,
        totalMembers,
        onlineMembers,
        guildRoles,
        emojis,
        giconURL,
        guildCreatedAt,
        targetGuild.name
    );
}
async function updateUsers() {
    if(!targetGuild)
        return;
    
    const now = new Date();
    for (const [userId, data] of UserList) {
        if (data.upDate && (now - data.upDate) < (2 * 60 * 1000))
            continue;

        try {
            setTimeout(async () => {//spam bypass 
                const member = await targetGuild.members.fetch(userId);

                UserList.set(userId, {
                    member,
                    upDate: new Date()
                });
            }, 500);
        } catch (x) {
            console.info(`Kullanıcı ${userId} güncellenemedi çünkü yarramın başında:`, x);
        }
    }
} 
function getUserListString() {
    if (UserList.size === 0) return "User listesi boş.";

    let result = "";

    for (const [userId, data] of UserList) {
        const username = data.member?.user?.tag || "Bilinmiyor";
        const joinedAt = data.member?.joinedAt
            ? `<t:${Math.floor(data.member.joinedAt.getTime() / 1000)}:F>`
            : "Bilinmiyor";
        const lastUpdate = data.upDate
            ? `<t:${Math.floor(data.upDate.getTime() / 1000)}:R>`
            : "Bilinmiyor";

        result += `**Kullanıcı:** ${username} (ID: ${userId})\n`;
        result += `**Sunucuya Katılma:** ${joinedAt}\n`;
        result += `**Cache Güncelleme:** ${lastUpdate}\n`;
        result += `----------------------\n`;
    }

    return result;
}
async function initializeCache(guildId = "1368261116865548359") { 
    if (!client.isReady()) {
        await new Promise(resolve => {
            client.once('ready', resolve);
        });
    }
    
    if (!targetGuild)
        targetGuild = await client.guilds.fetch(guildId).catch(() => null);

    await updateGuild();
    setInterval(async () => {
        await updateGuild();
        await updateUsers();
    }, (2 * 60 * 1000));//2dak


    //CleanupCache
    setInterval(() => {
        UserList.clear();
    }, (1 * 24 * 60 * 60 * 1000));//1gün
}
module.exports = {
    targetGuild,
    c_Guild,
    setTargetGuild,
    getTargetGuild,
    getUserListString,
    initializeCache
};