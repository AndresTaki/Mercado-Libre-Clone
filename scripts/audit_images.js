const fs = require('fs');
const path = require('path');

function walk(dir, list = []) {
    fs.readdirSync(dir).forEach(f => {
        const full = path.join(dir, f);
        if (fs.statSync(full).isDirectory()) walk(full, list);
        else if (full.endsWith('.html')) list.push(full);
    });
    return list;
}

async function auditImages() {
    const files = walk('frontend');
    const imgMap = new Map();
    const regex = /<img[^>]+src=["']([^"']+)["']/gi;

    files.forEach(file => {
        const content = fs.readFileSync(file, 'utf-8');
        let m;
        while ((m = regex.exec(content)) !== null) {
            const src = m[1];
            if (!imgMap.has(src)) imgMap.set(src, []);
            imgMap.get(src).push(file);
        }
    });

    console.log(`Found ${imgMap.size} unique image src attributes across ${files.length} HTML files.`);
    const remote = [...imgMap.keys()].filter(k => k.startsWith('http'));
    console.log(`Checking ${remote.length} remote images...`);

    const failed = [];
    for (const url of remote) {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 3000);
            const res = await fetch(url, { method: 'HEAD', signal: controller.signal });
            clearTimeout(timeout);
            if (!res.ok) {
                failed.push({ url, status: res.status, files: imgMap.get(url) });
            }
        } catch (err) {
            failed.push({ url, status: err.message, files: imgMap.get(url) });
        }
    }

    console.log(`\nFailed / Broken images: ${failed.length}`);
    failed.forEach(f => {
        console.log(`\n❌ [${f.status}] ${f.url}`);
        console.log(`   In files: ${f.files.join(', ')}`);
    });

    fs.writeFileSync('scripts/broken_images.json', JSON.stringify(failed, null, 2));
}

auditImages().catch(console.error);
