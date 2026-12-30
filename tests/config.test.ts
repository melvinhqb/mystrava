import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';
import { injectConfig, loadConfig } from '../scripts/config.ts';
import { DEFAULT_CONFIG, parseConfig } from '../src/config/schema.ts';
import { contrast, themeCss } from '../src/config/theme.ts';

const read = (yaml: string) => parseConfig(parse(yaml));

test('le fichier fourni est valide et garde les réglages d\'origine', () => {
  const { layout, ...rest } = loadConfig('mystrava.config.yml');
  assert.deepEqual({ ...rest, layout: null }, DEFAULT_CONFIG);
  assert.equal(layout?.length, 13);
});

test('un fichier vide donne la configuration d\'origine', () => assert.deepEqual(read('# rien'), DEFAULT_CONFIG));

test('les options sont lues, formats sans guillemets et couleur courte compris', () => {
  const config = read('customization: false\nperiod: all\ntheme: { accent: "#06c" }\nlayout:\n  - block: map\n    size: 4:2\n    options: { center: [49, 2], zoom: 13 }');
  assert.equal(config.customization, false);
  assert.equal(config.period, 'all');
  assert.equal(config.theme.accent, '#0066CC');
  assert.deepEqual(config.layout, [{ block: 'map', size: '4:2', options: { center: [49, 2], zoom: 13 } }]);
});

test('les erreurs sont toutes signalées', () => {
  const invalid = 'customisation: true\nperiod: 12\ntheme:\n  accent: #FC4C02\nlayout:\n  - { block: pace, size: "4:2" }\n  - { block: pace }\n  - { block: inconnu }\n  - { block: map, options: { zoom: 99 } }\n  - pace';
  assert.throws(() => read(invalid), ({ message }: Error) => {
    for (const part of ['customisation : option inconnue', 'period', 'theme.accent', 'layout[1].size', 'layout[2].block', 'layout[3].block', 'layout[4].options', 'layout[5]']) {
      assert.ok(message.includes(part), `${part} absent de :\n${message}`);
    }
    return true;
  });
  assert.throws(() => read('theme:\n  accent: #FC4C02'), /guillemets/);
});

test('la page peut être configurée plusieurs fois et le contenu ne ferme pas la balise', () => {
  const html = '<head><!-- app-config -->\n<!-- /app-config --></head>';
  const blue = parseConfig({ theme: { accent: '#0066CC' } });
  const once = injectConfig(html, blue, '<svg fill="#FC4C02"/>');
  assert.equal(injectConfig(once, blue, '<svg fill="#FC4C02"/>'), once);
  assert.ok(once.includes('--accent:#0066CC') && !once.includes('FC4C02'));
  assert.ok(!injectConfig(once, DEFAULT_CONFIG, '').includes('<style>'));
});

test('texte lisible dans les deux thèmes, quelle que soit la couleur', () => {
  for (const accent of ['#FFE600', '#0B1F4B', '#000000', '#FFFFFF', '#7C3AED', '#0066CC', '#16A34A']) {
    const [light, dark] = themeCss(accent).split('@media');
    for (const [css, tile] of [[light, '#FFFFFF'], [dark, '#1D1B1A']]) {
      const get = (name: string) => new RegExp(`${name}:(#\\w{6})`).exec(css)![1];
      assert.ok(contrast(get('--accent-text'), tile) >= 4.5, `${accent} sur ${tile}`);
      assert.ok(contrast(get('--on-accent'), get('[{;]--accent')) >= 3, `texte sur ${accent}`);
    }
  }
});

test('les formats de la documentation du fichier correspondent au catalogue', async () => {
  const { BLOCK_SIZES } = await import('../src/config/blocks.ts');
  const yaml = readFileSync('mystrava.config.yml', 'utf8');
  for (const [block, sizes] of Object.entries(BLOCK_SIZES)) {
    const comment = new RegExp(`block: ${block}\\b(?!-).*?#\\s+(.*)`).exec(yaml)?.[1];
    assert.deepEqual(comment?.split(', ').sort(), [...sizes].sort(), block);
  }
});
