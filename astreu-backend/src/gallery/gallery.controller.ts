import { Controller, Get, Param, Query, Req } from "@nestjs/common";
import { Request } from "express";
import { GalleryService } from "./gallery.service";

@Controller("gallery")
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Get(":category")
  async getImages(
    @Param("category") category: string,
    @Query("page") page: string,
    @Query("limit") limit: string,
    @Req() request: Request,
  ) {
    const forwardedProtocol = request.headers["x-forwarded-proto"];
    const protocol = typeof forwardedProtocol === "string" ? forwardedProtocol : request.protocol;
    const baseUrl = `${protocol}://${request.get("host")}`;
    return this.galleryService.getPage(category, Number(page), Number(limit), baseUrl);
  }
}
