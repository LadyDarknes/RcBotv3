
// Test
const problemText = "a:rc_pet:1379864149118554203";
console.log('='.repeat(50));
processEmojis(problemText);
console.log('\n' + '='.repeat(50));
processEmojis("Merhaba :rc_pet: nasılsın?");
console.log('\n' + '='.repeat(50));
AMoji.slice(0, 5).forEach((emoji, index) => {
    console.log(`${index + 1}. ${emoji.name} -> ${emoji.url}`);
});