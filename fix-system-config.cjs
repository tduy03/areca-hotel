const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/system-config/index.tsx', 'utf8');

// Fix 1: First phones map - add fragment wrapper
content = content.replace(
  '{fields.map((field) => (\n                    <Space\n                      key={field.key}\n                      style={{ display: \'flex\', marginBottom: 8 }}\n                    >\n                      <Radio value={field.name} aria-label={`Ch\u1ecdn s\u1ed1 \u0111i\u1ec7n tho\u1ea1i ${field.name + 1}`}/>',
  '{fields.map((field) => (\n                    <>\n                      <Space\n                        key={field.key}\n                        style={{ display: \'flex\', marginBottom: 8 }}\n                      >\n                        <Radio value={field.name} aria-label={`Ch\u1ecdn s\u1ed1 \u0111i\u1ec7n tho\u1ea1i ${field.name + 1}`}/>'
);

// Fix 2: Close fragment after first map and remove div radiogroup
content = content.replace(
  '                    </Space>\n                  <div role="radiogroup" aria-label="S\u1ed1 \u0111i\u1ec7n tho\u1ea1i ch\u00ednh">',
  '                    </Space>\n                    </>\n                  )))'
);

// Fix 3: Remove duplicate Radio.Group section for phones
content = content.replace(
  /<div role="radiogroup" aria-label="S\u1ed1 \u0111i\u1ec7n tho\u1ea1i ch\u00ednh">[\s\S]*?<\/Radio\.Group>\n                    <\/div>/,
  ''
);

// Fix 4: First emails map - add fragment wrapper
content = content.replace(
  '{fields.map((field) => (\n                      <Space\n                        key={field.key}\n                        style={{ display: \'flex\', marginBottom: 8 }}\n                      >\n                        <Radio value={field.name} aria-label={`Ch\u1ecdn email ${field.name + 1}`}/>',
  '{fields.map((field) => (\n                      <>\n                        <Space\n                          key={field.key}\n                          style={{ display: \'flex\', marginBottom: 8 }}\n                        >\n                          <Radio value={field.name} aria-label={`Ch\u1ecdn email ${field.name + 1}`}/>'
);

// Fix 5: Close fragment after first emails map and remove div radiogroup
content = content.replace(
  '                    </Space>\n                  <div role="radiogroup" aria-label="Email ch\u00ednh">',
  '                    </Space>\n                    </>\n                  )))'
);

// Fix 6: Remove duplicate Radio.Group section for emails
content = content.replace(
  /<div role="radiogroup" aria-label="Email ch\u00ednh">[\s\S]*?<\/Radio\.Group>\n                    <\/div>/,
  ''
);

fs.writeFileSync('src/modules/admin/pages/system-config/index.tsx', content);
console.log('Fixed!');