const fs = require('fs');
const path = require('path');

// Try to require adm-zip from various possible locations
let AdmZip;
const possiblePaths = [
    'adm-zip',  // Global or from node_modules
    path.join(__dirname, '..', 'node_modules', 'adm-zip'),  // Plugin's node_modules
    path.join(__dirname, 'node_modules', 'adm-zip'),  // js/node_modules
];

for (const modulePath of possiblePaths) {
    try {
        AdmZip = require(modulePath);
        break;
    } catch (err) {
        // Continue to next path
    }
}

if (!AdmZip) {
    const errorMsg = `adm-zip module not found. Please run 'npm install' in the plugin directory: ${path.join(__dirname, '..')}`;
    console.error(errorMsg);
    throw new Error(errorMsg);
}

/**
 * Extract mergedimage.png from a KRA file (which is a ZIP archive)
 * @param {string} src - Path to the .kra file
 * @param {string} dest - Path where the extracted PNG should be saved
 * @returns {Promise<void>}
 */
async function kra2png(src, dest) {
    if (!fs.existsSync(src)) {
        throw new Error(`KRA file not found: ${src}`);
    }

    const zip = new AdmZip(src);
    const entries = zip.getEntries();
    
    // KRA files contain mergedimage.png (flattened preview) or preview.png
    let imageEntry = entries.find(entry => 
        entry.entryName === 'mergedimage.png' || 
        entry.entryName === 'preview.png'
    );
    
    if (!imageEntry) {
        // Fallback: find any PNG file in the root
        imageEntry = entries.find(entry => 
            entry.entryName.endsWith('.png') && 
            !entry.entryName.includes('/')
        );
    }
    
    if (!imageEntry) {
        throw new Error(`No preview image found in KRA file. Available entries: ${entries.map(e => e.entryName).join(', ')}`);
    }
    
    const imageData = imageEntry.getData();
    const destDir = path.dirname(dest);
    if (!fs.existsSync(destDir)) {
        await fs.promises.mkdir(destDir, { recursive: true });
    }
    await fs.promises.writeFile(dest, imageData);
}

/**
 * Extract mergedimage.png from a KRA file and return as buffer
 * @param {string} src - Path to the .kra file
 * @returns {Promise<Buffer>}
 */
async function kra2buffer(src) {
    if (!fs.existsSync(src)) {
        throw new Error(`KRA file not found: ${src}`);
    }

    const zip = new AdmZip(src);
    const entries = zip.getEntries();
    
    // KRA files contain mergedimage.png (flattened preview) or preview.png
    let imageEntry = entries.find(entry => 
        entry.entryName === 'mergedimage.png' || 
        entry.entryName === 'preview.png'
    );
    
    if (!imageEntry) {
        // Fallback: find any PNG file in the root
        imageEntry = entries.find(entry => 
            entry.entryName.endsWith('.png') && 
            !entry.entryName.includes('/')
        );
    }
    
    if (!imageEntry) {
        throw new Error(`No preview image found in KRA file. Available entries: ${entries.map(e => e.entryName).join(', ')}`);
    }
    
    return imageEntry.getData();
}

module.exports = {
    kra2png: kra2png,
    kra2buffer: kra2buffer
};

