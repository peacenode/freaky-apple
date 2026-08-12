import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("prerenders the Freaky Apple release page", async () => {
  const html = await readFile(new URL("out/index.html", root), "utf8");

  assert.match(html, /<title>The Original Freaky Apple<\/title>/i);
  assert.match(html, />Adopt in Codex</i);
  assert.match(html, />Adopt in ChatGPT</i);
  assert.match(
    html,
    /<link(?=[^>]*rel="icon")(?=[^>]*href="\/favicon\.ico")[^>]*>/i,
  );
  assert.match(
    html,
    /<link(?=[^>]*rel="apple-touch-icon")(?=[^>]*href="\/apple-touch-icon\.png")[^>]*>/i,
  );
  assert.match(
    html,
    /<meta(?=[^>]*property="og:image")(?=[^>]*content="https:\/\/freakyapple\.peaceno\.de\/og-v2\.png")[^>]*>/i,
  );
  assert.match(
    html,
    /<meta(?=[^>]*property="og:site_name")(?=[^>]*content="The Original Freaky Apple")[^>]*>/i,
  );
  assert.match(
    html,
    /<meta(?=[^>]*name="twitter:image")(?=[^>]*content="https:\/\/freakyapple\.peaceno\.de\/og-v2\.png")[^>]*>/i,
  );

  const installAction = html.match(
    /<button[^>]*>.*?Adopt in Codex.*?<\/button>/i,
  )?.[0];
  const adoptionAction = html.match(
    /<a[^>]*href="https:\/\/chatgpt\.com\/s\/sharepet_6a6e410cda3c8191af7f4bb32f6733da"[^>]*>.*?Adopt in ChatGPT.*?<\/a>/i,
  )?.[0];

  assert.ok(installAction);
  assert.ok(adoptionAction);
  assert.ok(html.indexOf(adoptionAction) < html.indexOf(installAction));
  assert.match(installAction, /\bbg-primary\b/);
  assert.match(installAction, /\bgap-2\b/);
  assert.match(adoptionAction, /\bbg-secondary\b/);
  assert.match(adoptionAction, /target="_blank"/i);
  assert.match(adoptionAction, /rel="noopener noreferrer"/i);
  assert.match(adoptionAction, /Adopt in ChatGPT.*?↗/i);

  assert.doesNotMatch(html, /codex-preview/i);
  assert.doesNotMatch(html, /codex:\/\/pets\/install/i);
});

test("ships the public pet and manual download", async () => {
  await Promise.all([
    access(new URL("out/pets/freaky-apple/pet.json", root)),
    access(new URL("out/pets/freaky-apple/spritesheet.webp", root)),
    access(new URL("out/downloads/freaky-apple-codex-pet.zip", root)),
    access(new URL("out/favicon.ico", root)),
    access(new URL("out/favicon.png", root)),
    access(new URL("out/apple-touch-icon.png", root)),
    access(new URL("out/og-v2.png", root)),
    access(new URL("source/freaky-apple/validation.json", root)),
  ]);

  const manifest = JSON.parse(
    await readFile(
      new URL("out/pets/freaky-apple/pet.json", root),
      "utf8",
    ),
  );

  assert.equal(manifest.id, "freaky-apple");
  assert.equal(manifest.spriteVersionNumber, 2);
  assert.equal(manifest.spritesheetPath, "spritesheet.webp");
});

test("records a passing v2 atlas validation", async () => {
  const validation = JSON.parse(
    await readFile(new URL("source/freaky-apple/validation.json", root), "utf8"),
  );

  assert.equal(validation.ok, true);
  assert.equal(validation.sprite_version_number, 2);
  assert.equal(validation.width, 1536);
  assert.equal(validation.height, 2288);
  assert.deepEqual(validation.errors, []);
});

test("copies a transparent Codex install prompt", async () => {
  const source = await readFile(
    new URL("components/floating-playground.tsx", root),
    "utf8",
  );

  assert.match(source, /navigator\.clipboard\.writeText\(INSTALL_PROMPT\)/);
  assert.match(
    source,
    /https:\/\/freakyapple\.peaceno\.de\/downloads\/freaky-apple-codex-pet\.zip/,
  );
  assert.match(source, /contains only pet\.json and spritesheet\.webp/);
  assert.doesNotMatch(source, /codex:\/\/pets\/install/);
  assert.doesNotMatch(source, /<Dialog/);
});

test("ships a validated ChatGPT web-pet export", async () => {
  const validationUrl = new URL(
    "source/chatgpt/20260801T183805Z/validation-png.json",
    root,
  );
  const validation = JSON.parse(await readFile(validationUrl, "utf8"));

  await Promise.all([
    access(
      new URL(
        "source/chatgpt/20260801T183805Z/freaky-apple-chatgpt.png",
        root,
      ),
    ),
    access(
      new URL(
        "source/chatgpt/20260801T183805Z/freaky-apple-chatgpt.webp",
        root,
      ),
    ),
  ]);

  assert.equal(validation.ok, true);
  assert.equal(validation.width, 1536);
  assert.equal(validation.height, 1872);
  assert.equal(validation.transparent_rgb_residue_pixels, 0);
});
