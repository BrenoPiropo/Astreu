import { Injectable, NotFoundException } from "@nestjs/common";
import * as fs from "fs";
import { mkdir } from "fs/promises";
import { basename, extname, join } from "path";
import * as sharpModule from "sharp";

const sharp = ((sharpModule as any).default ?? sharpModule) as typeof import("sharp").default;

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

export interface GalleryPage {
  items: Array<{
    id: string;
    name: string;
    category: string;
    thumbnailUrl: string;
    detailUrl: string;
    originalUrl: string;
    width: number;
    height: number;
    aspectRatio: number;
  }>;
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

@Injectable()
export class GalleryService {
  private readonly datasetRoot = join(process.cwd(), "uploads", "dataset");
  private readonly variantsRoot = join(process.cwd(), "uploads", "gallery-cache");

  async getPage(categoryInput: string, pageInput: number, limitInput: number, baseUrl: string): Promise<GalleryPage> {
    const category = this.resolveCategory(categoryInput);
    const page = Math.max(1, Number.isFinite(pageInput) ? pageInput : 1);
    const limit = Math.min(50, Math.max(1, Number.isFinite(limitInput) ? limitInput : 20));
    const directory = join(this.datasetRoot, category);

    const files = fs.readdirSync(directory)
      .filter((file) => IMAGE_EXTENSIONS.has(extname(file).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

    const start = (page - 1) * limit;
    const selectedFiles = files.slice(start, start + limit);
    const items = await Promise.all(selectedFiles.map((file) => this.describeImage(category, file, baseUrl)));

    return { items, page, limit, total: files.length, hasMore: start + selectedFiles.length < files.length };
  }

  private resolveCategory(categoryInput: string) {
    const category = decodeURIComponent(categoryInput);
    if (category !== basename(category) || category.includes("..")) {
      throw new NotFoundException("Categoria inválida");
    }
    const directory = join(this.datasetRoot, category);
    if (!fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) {
      throw new NotFoundException(`Setor espacial não encontrado: ${category}`);
    }
    return category;
  }

  private async describeImage(category: string, file: string, baseUrl: string) {
    const originalPath = join(this.datasetRoot, category, file);
    const outputName = `${basename(file, extname(file))}.webp`;
    const thumbnailDirectory = join(this.variantsRoot, "thumbnail", category);
    const detailDirectory = join(this.variantsRoot, "detail", category);
    const thumbnailPath = join(thumbnailDirectory, outputName);
    const detailPath = join(detailDirectory, outputName);

    await Promise.all([mkdir(thumbnailDirectory, { recursive: true }), mkdir(detailDirectory, { recursive: true })]);
    const metadata = await sharp(originalPath).metadata();

    await Promise.all([
      this.createVariant(originalPath, thumbnailPath, 480, 68),
      this.createVariant(originalPath, detailPath, 1440, 82),
    ]);

    const encodedCategory = encodeURIComponent(category);
    const encodedFile = encodeURIComponent(file);
    const encodedOutput = encodeURIComponent(outputName);
    const width = metadata.width || 1;
    const height = metadata.height || 1;

    return {
      id: `${category}:${file}`,
      name: basename(file, extname(file)).replace(/[_-]+/g, " "),
      category,
      thumbnailUrl: `${baseUrl}/uploads/gallery-cache/thumbnail/${encodedCategory}/${encodedOutput}`,
      detailUrl: `${baseUrl}/uploads/gallery-cache/detail/${encodedCategory}/${encodedOutput}`,
      originalUrl: `${baseUrl}/uploads/dataset/${encodedCategory}/${encodedFile}`,
      width,
      height,
      aspectRatio: width / height,
    };
  }

  private async createVariant(source: string, destination: string, size: number, quality: number) {
    if (fs.existsSync(destination)) return;
    await sharp(source)
      .rotate()
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toFile(destination);
  }
}
