import fs from 'fs';

const content = fs.readFileSync('src/modules/admin/pages/system-config/index.tsx', 'utf8');

let fixed = content;

// Fix 1: First phones map - add fragment wrapper
fixed = fixed.replace(
  '{fields.map((field) => (\n                    <Space\n                      key={field.key}\n                      style={{ display: \'flex\', marginBottom: 8 }}\n                    >\n                      <Radio value={field.name} aria-label={`Ch\u1ecdn s\u1ed1 \u0111i\u1ec7n tho\u1ea1i ${field.name + 1}`}/>',
  '{fields.map((field) => (\n                    <>\n                      <Space\n                        key={field.key}\n                        style={{ display: \'flex\', marginBottom: 8 }}\n                      >\n                        <Radio value={field.name} aria-label={`Ch\u1ecdn s\u1ed1 \u0111i\u1ec7n tho\u1ea5i ${field.name + 1}`}/>'
);

// Fix 2: Close fragment after first map and remove div radiogroup
fixed = fixed.replace(
  '                    </Space>\n                  <div role="radiogroup" aria-label="S\u1ed1 \u0111i\u1ec7n tho\u1ea1i ch\u00ednh">',
  '                    </Space>\n                    </>\n                  )))'
);

// Fix 3: Remove duplicate Radio.Group section for phones (the big block)
fixed = fixed.replace(
  /<div role="radiogroup" aria-label="S\u1ed1 \u0111i\u1ec7n tho\u1ea1i ch\u00ednh">[\s\S]*?<\/Radio\.Group>\n                    <\/div>/,
  ''
);

// Fix 4: First emails map - add fragment wrapper
fixed = fixed.replace(
  '{fields.map((field) => (\n                      <Space\n                        key={field.key}\n                        style={{ display: \'flex\', marginBottom: 8 }}\n                      >\n                        <Radio value={field.name} aria-label={`Ch\u1ecdn email ${field.name + 1}`}/>',
  '{fields.map((field) => (\n                      <>\n                        <Space\n                          key={field.key}\n                          style={{ display: \'flex\', marginBottom: 8 }}\n                        >\n                        <Radio value={field.name} aria-label={`Ch\u1ecdn email ${field.name + 1}`}/>'
);

// Fix 5: Close fragment after first emails map and remove div radiogroup
fixed = fixed.replace(
  '                    </Space>\n                  <div role="radiogroup" aria-label="Email ch\u00ednh">',
  '                    </Space>\n                    </>\n                  )))'
);

// Fix 6: Remove duplicate Radio.Group section for emails
fixed = fixed.replace(
  /<div role="radiogroup" aria-label="Email ch\u00ednh">[\s\S]*?<\/Radio\.Group>\n                    <\/div>/,
  ''
);

fs.writeFileSync('src/modules/admin/pages/system-config/index.tsx', fixed);
console.log('Fixed!');