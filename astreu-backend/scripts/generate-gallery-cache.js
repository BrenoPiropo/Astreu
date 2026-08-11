const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const datasetRoot = path.join(process.cwd(), "uploads", "dataset");
const cacheRoot = path.join(process.cwd(), "uploads", "gallery-cache");
const extensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

async function variant(source, destination, size, quality) {
  if (fs.existsSync(destination)) return false;
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  await sharp(source)
    .rotate()
    .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
    .webp({ quality, effort: 4 })
    .toFile(destination);
  return true;
}

async function main() {
  const categories = fs.readdirSync(datasetRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  let created = 0;
  let skipped = 0;

  for (const category of categories) {
    const sourceDirectory = path.join(datasetRoot, category.name);
    const files = fs.readdirSync(sourceDirectory).filter((file) => extensions.has(path.extname(file).toLowerCase()));

    for (let index = 0; index < files.length; index += 4) {
      const batch = files.slice(index, index + 4);
      await Promise.all(batch.map(async (file) => {
        const source = path.join(sourceDirectory, file);
        const output = `${path.basename(file, path.extname(file))}.webp`;
        const results = await Promise.all([
          variant(source, path.join(cacheRoot, "thumbnail", category.name, output), 480, 68),
          variant(source, path.join(cacheRoot, "detail", category.name, output), 1440, 82),
        ]);
        created += results.filter(Boolean).length;
        skipped += results.filter((value) => !value).length;
      }));
    }
    console.log(`${category.name}: ${files.length} imagens processadas`);
  }

  console.log(`Cache concluído: ${created} variantes criadas, ${skipped} já existentes.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

