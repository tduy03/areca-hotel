const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/system-config/index.tsx', 'utf8');

// Fix line 566: add fragment wrapper to first map
content = content.replace(
  '{fields.map((field) => (\n                    <Space',
  '{fields.map((field) => (\n                    <>\n                      <Space'
);

// Fix closing of first map: add </> after </Space> and remove div radiogroup
content = content.replace(
  '                      </Space>\n                  <div role="radiogroup" aria-label="Email chính">',
  '                      </Space>\n                    </>\n                  )))'
);

// Remove the div radiogroup and second Radio.Group section (the big block)
content = content.replace(
  '<div role="radiogroup" aria-label="Email chính">\n                    {fields.map((field) => (\n                      <Space\n                        key={field.key}\n                        align="start"\n                        style={{ display: "flex", marginBottom: 8 }}\n                      >\n                          <Radio\n                            checked={form.getFieldValue("primaryEmailIndex") === field.name}\n                            onChange={() => {\n                              form.setFieldValue("primaryEmailIndex", field.name)\n                              form.setFieldValue("primaryEmail", form.getFieldValue("emails")?.[field.name]?.value || "")\n                            }}\n                            aria-label={`Ch\u1ecdn email ${field.name + 1}`}\n                          />\n                        <Form.Item\n                          {...field}\n                          name={[field.name, "value"]}\n                          style={{ marginBottom: 0 }}\n                          rules={[\n                            {\n                              type: "email",\n                              transform: (value) => value?.trim(),\n                              message: "Email ch\u01b0a \u0111\u01b1ng \u0111\u1ecbnh d\u1ea1ng"\n                            },\n                            { required: true, message: "Nh\u1eadp email" },\n                            {\n                              validator: (_rule, value) => {\n                                if (!value) return Promise.resolve()\n                                const current = normalizeEmail(value)\n                                const duplicates = (form.getFieldValue("emails") || [])\n                                  .map((item: any) => normalizeEmail(typeof item === "object" ? item?.value : item))\n                                  .filter((email: string) => email === current).length\n                                return duplicates > 1\n                                  ? Promise.reject(new Error("Email n\u00e0y \u0111\u00e3 \u0111\u01b0\u1ee3c nh\u1eadp"))\n                                  : Promise.resolve()\n                              }\n                            }\n                          ]}\n                        >\n                          <Input\n                            type="email"\n                            maxLength={254}\n                            style={{ width: 280 }}\n                            placeholder="email@domain.com"\n                          />\n                        </Form.Item>\n                        <Button danger onClick={() => remove(field.name)}>\n                          X\u00f3a\n                        </Button>\n                      </Space>\n                    ))}\n                  </Radio.Group>\n                    </div>',
  ''
);

// Fix closing tags
content = content.replace(
  '                </Radio.Group>\n                    </div>',
  '                )))'
);

fs.writeFileSync('src/modules/admin/pages/system-config/index.tsx', content);
console.log('Fixed!');