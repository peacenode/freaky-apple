# The Original Freaky Apple

The original freaky apple — an animated pet for ChatGPT and Codex.

Character reference: [Freaky Apple With Tongue Out](https://knowyourmeme.com/photos/3119865-ai-fruits-eating-themselves-niche-fruit),
from the AI Fruits Eating Themselves / Niche Fruit meme.

## Install

### With ChatGPT

Open the [Freaky Apple pet page](https://chatgpt.com/s/sharepet_6a6e410cda3c8191af7f4bb32f6733da)
and select **Adopt** to add an editable copy to your ChatGPT pet library.

### With Codex

1. Open [freakyapple.peaceno.de](https://freakyapple.peaceno.de).
2. Select **Adopt in Codex**.
3. Open a new Codex task, paste the prompt, and submit it.
4. Review any requested file or network permissions before approving them.

Codex will download the public ZIP, inspect its contents, and place the pet in
the current user's Codex pets directory without changing other pets.

### Manually

1. Download [`freaky-apple-codex-pet.zip`](public/downloads/freaky-apple-codex-pet.zip).
2. Extract the archive.
3. Copy the extracted `freaky-apple` directory to
   `$CODEX_HOME/pets/freaky-apple`. When `CODEX_HOME` is not set, use
   `~/.codex/pets/freaky-apple`.
4. Confirm these two required files are directly inside that directory:

   ```text
   freaky-apple/
   ├── pet.json
   └── spritesheet.webp
   ```

5. Refresh or reopen Codex. Freaky Apple should appear in the pet picker.

Do not replace an existing `freaky-apple` directory without backing it up
first. The ZIP also includes `validation.json` as optional provenance metadata;
Codex does not require it to run the pet.

## Files

- [`pet.json`](public/pets/freaky-apple/pet.json): the Codex pet manifest.
- [`spritesheet.webp`](public/pets/freaky-apple/spritesheet.webp): the animated v2 spritesheet.
- [`freaky-apple-codex-pet.zip`](public/downloads/freaky-apple-codex-pet.zip): the installable pet directory.
- [Codex validation](source/freaky-apple/validation.json): optional spritesheet validation metadata.
- [`freaky-apple-chatgpt.png`](source/chatgpt/20260801T183805Z/freaky-apple-chatgpt.png): the ChatGPT-compatible 1536 × 1872 pet sheet.
- [ChatGPT validation](source/chatgpt/20260801T183805Z/validation-png.json): validation metadata for the uploaded PNG.
