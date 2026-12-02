import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Each entry lists the GLB nodes used by its product hotspots and exploded view.
// The headphone story is procedurally modelled and validated by parts-config.test.mjs.
const catalogue = {
  'halo-headphones.glb': ['headband', 'yoke_l', 'yoke_r', 'cup_l', 'cup_r', 'cushion_l', 'cushion_r', 'driver_l', 'driver_r', 'logo_l', 'logo_r'],
  'aero-earbuds.glb': ['case', 'bud_l', 'bud_r', 'case_lid', 'stem_l', 'stem_r', 'tip_l', 'tip_r'],
  'sonora-speaker.glb': ['body', 'control_panel', 'endcap_l', 'endcap_r', 'grille_l', 'grille_r', 'button_1', 'button_2', 'button_3'],
  'power-bank.glb': ['body', 'cable', 'edge_trim', 'cable_connector', 'status_leds'],
  'usb-charger.glb': ['charger', 'pins', 'pin_right', 'usb_port', 'port_insert'],
  'pulse-watch.glb': ['display', 'strap_top', 'strap_bottom', 'bezel', 'crown', 'button_top', 'button_bottom'],
  'usb-drive.glb': ['body', 'connector', 'cap', 'connector_tip', 'loop'],
  'usb-cables.glb': ['cable_one', 'cable_two', 'tie_one', 'tie_two', 'connector_one', 'connector_two', 'connector_tip_one', 'connector_tip_two'],
};

function readGlb(bytes) {
  if (bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(4) !== 2) throw new Error('Not a GLB v2 file');
  if (bytes.readUInt32LE(8) !== bytes.length) throw new Error('GLB declared length does not match file size');
  const length = bytes.readUInt32LE(12);
  if (bytes.readUInt32LE(16) !== 0x4e4f534a) throw new Error('The first GLB chunk is not JSON');
  return JSON.parse(bytes.toString('utf8', 20, 20 + length).trim());
}

let failed = false;
for (const [filename, required] of Object.entries(catalogue)) {
  for (const candidate of [filename, filename.replace('.glb', '.mobile.glb')]) {
  try {
    const bytes = await readFile(resolve('public/models', candidate));
    const document = readGlb(bytes);
    const names = new Set((document.nodes ?? []).map((node) => node.name).filter(Boolean));
    const missing = required.filter((name) => !names.has(name));
    if (missing.length) {
      failed = true;
      console.error(`${filename}: missing required model nodes: ${missing.join(', ')}`);
    } else {
      console.log(`${candidate}: validated ${required.length} hotspot/exploded-part nodes`);
    }
  } catch (error) {
    failed = true;
    console.error(`${candidate}: ${error.message}`);
  }
  }
}
if (failed) process.exitCode = 1;
