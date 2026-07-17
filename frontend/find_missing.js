const fs = require('fs');
const path = require('path');

const directoryPath = __dirname;
const missingFiles = new Set();
const existingFiles = new Set();
const allHrefs = new Set();

fs.readdir(directoryPath, (err, files) => {
    if (err) {
        return console.log('Unable to scan directory: ' + err);
    }
    
    files.forEach(file => {
        existingFiles.add(file);
    });

    files.forEach(file => {
        if (file.endsWith('.html') || file.endsWith('.js')) {
            const content = fs.readFileSync(path.join(directoryPath, file), 'utf8');
            const hrefRegex = /href=["']([^"']+\.html)["']/gi;
            let match;
            while ((match = hrefRegex.exec(content)) !== null) {
                const link = match[1];
                if (!link.startsWith('http') && !link.startsWith('//')) {
                    // Extract just the filename if it has paths
                    const filename = path.basename(link.split('?')[0].split('#')[0]);
                    allHrefs.add(filename);
                }
            }
        }
    });

    allHrefs.forEach(link => {
        if (!existingFiles.has(link)) {
            missingFiles.add(link);
        }
    });

    console.log("=== FALTANTES EN TODO EL PROYECTO ===");
    if (missingFiles.size === 0) {
        console.log("No se encontraron archivos HTML faltantes (referenciados pero inexistentes).");
    } else {
        console.log(Array.from(missingFiles).sort().join('\n'));
    }
});
