const { exec }  = require('child_process');
const { path }  = require('path');


setInterval(() => {
    console.log('Backing up data...');
    const command = 'git add data/memory.json && git commit -m "Automated backup" && git push';
    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`[BACKUP] Error during backup: ${error.message}`);
            return;
        }
        if (stderr)
        {
            console.log(`[BACKUP]: ${stderr}`);
        }
});
},60 * 60* 1000);