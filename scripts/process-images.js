import { removeBackground } from "@imgly/background-removal-node";
import sharp from "sharp";
import fs from "fs";
import path from "path";

const imgPath = "src/assets/img";
const outputTransparent = path.join(imgPath, "logo_transparent.png");
const logoInput = path.join(imgPath, "logo.png");

async function main() {
  console.log("Processing logo background removal...");
  try {
    const blob = await removeBackground(logoInput);
    const buffer = Buffer.from(await blob.arrayBuffer());
    fs.writeFileSync(outputTransparent, buffer);
    console.log("Logo background removed: " + outputTransparent);
  } catch (e) {
    console.error("Error removing background from logo:", e);
  }

  console.log("Converting images to WebP...");
  const files = fs.readdirSync(imgPath).filter(f => f.endsWith(".png") || f.endsWith(".jpg") || f.endsWith(".jpeg"));
  for (const file of files) {
    const inputPath = path.join(imgPath, file);
    const outputPath = path.join(imgPath, file.replace(/\.(png|jpe?g)$/, ".webp"));
    
    // We already have logo_transparent.png, let's treat it correctly
    await sharp(inputPath)
      .webp({ quality: 75 })
      .toFile(outputPath);
    console.log(`Converted ${file} to ${path.basename(outputPath)}`);
  }
}

main();
