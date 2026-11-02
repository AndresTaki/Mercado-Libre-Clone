const fs = require('fs');
const path = require('path');

const frontendDir = path.resolve(__dirname, '..');

function getFilesRecursively(dir, filter) {
    let results = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'scripts') {
                results = results.concat(getFilesRecursively(fullPath, filter));
            }
        } else if (filter(entry.name)) {
            results.push(fullPath);
        }
    }
    return results;
}

const htmlAndJsFiles = getFilesRecursively(frontendDir, name => name.endsWith('.html') || name.endsWith('.js'));
const missingLinks = [];
let checkedCount = 0;

htmlAndJsFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const dir = path.dirname(file);
    const hrefRegex = /(?:href|src|action)=["']([^"']+\.html(?:[?#][^"']*)?)["']/gi;
    let match;
    while ((match = hrefRegex.exec(content)) !== null) {
        const link = match[1];
        if (
            link.startsWith('http://') || 
            link.startsWith('https://') || 
            link.startsWith('//') || 
            link.startsWith('#') ||
            link.includes('${')
        ) {
            continue;
        }

        checkedCount++;
        const cleanLink = link.split('?')[0].split('#')[0];
        const resolvedPath = path.resolve(dir, cleanLink);

        if (!fs.existsSync(resolvedPath)) {
            missingLinks.push({
                file: path.relative(frontendDir, file),
                link,
                resolvedPath: path.relative(frontendDir, resolvedPath)
            });
        }
    }
});

console.log("=== AUDITORÍA DE ENLACES DEL FRONTEND ===");
console.log(`Archivos analizados: ${htmlAndJsFiles.length}`);
console.log(`Enlaces comprobados: ${checkedCount}`);

if (missingLinks.length === 0) {
    console.log("✅ No se encontraron archivos HTML faltantes (0 enlaces rotos).");
} else {
    console.log(`❌ Se encontraron ${missingLinks.length} enlaces rotos:`);
    missingLinks.forEach(m => {
        console.log(` - En [${m.file}]: "${m.link}" -> no existe en [${m.resolvedPath}]`);
    });
}
