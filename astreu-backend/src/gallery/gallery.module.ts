// src/gallery/gallery.module.ts
import { Module } from "@nestjs/common";
import { GalleryController } from "./gallery.controller"; // <--- Caminho relativo correto
import { GalleryService } from "./gallery.service";

@Module({
  controllers: [GalleryController],
  providers: [GalleryService],
})
export class GalleryModule {}
