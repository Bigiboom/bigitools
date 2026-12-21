/*!
	wow.export (https://github.com/Kruithne/wow.export)
	Authors: Kruithne <kruithne@gmail.com>
	License: MIT
	BigiTools : remplacement en JS pur du module natif mmap.node (compilé pour NW.js, inutilisable sous Electron).
	Le fichier est lu en mémoire au lieu d'être projeté : même interface (mapFile, data, isMapped, unmap, lastError).
 */
const fs = require('fs');
const log = require('./log');

class MmapObject {
	constructor() { this.data = null; this.isMapped = false; this.lastError = ''; }
	mapFile(file) {
		try { const b = fs.readFileSync(file); this.data = new Uint8Array(b.buffer, b.byteOffset, b.byteLength); this.isMapped = true; return true; }
		catch (e) { this.lastError = e.message; return false; }
	}
	unmap() { this.data = null; this.isMapped = false; return true; }
}

const virtual_files = new Set();
const create_virtual_file = () => { const o = new MmapObject(); virtual_files.add(o); return o; };
const release_virtual_files = () => {
	for (const o of virtual_files) { try { if (o.isMapped) o.unmap(); } catch (e) { /* ignoré */ } }
	log.write('released %d memory-mapped files', virtual_files.size);
	virtual_files.clear();
};
// Diagnostic BigiTools : nombre et taille des fichiers gardés en mémoire
const stats = () => { let n = 0, bytes = 0; for (const o of virtual_files) if (o.isMapped) { n++; bytes += o.data.byteLength; } return { n, mo: Math.round(bytes / 1048576) }; };
module.exports = { create_virtual_file, release_virtual_files, stats };
