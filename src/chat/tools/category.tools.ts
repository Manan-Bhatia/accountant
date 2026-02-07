import { Injectable } from '@nestjs/common';
import { CategoriesService } from '../../categories/categories.service';

@Injectable()
export class CategoryTools {
  constructor(private categoriesService: CategoriesService) {}

  async listCategories(userId: number): Promise<string> {
    const categories = await this.categoriesService.findAll(userId);

    return JSON.stringify({
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
      })),
    });
  }

  async createCategory(
    userId: number,
    args: { name: string },
  ): Promise<string> {
    const existing = await this.categoriesService.findByNameCaseInsensitive(
      userId,
      args.name,
    );
    if (existing) {
      return JSON.stringify({
        success: false,
        error: `Category "${args.name}" already exists`,
      });
    }

    const category = await this.categoriesService.create(userId, args.name);

    return JSON.stringify({
      success: true,
      category: {
        id: category.id,
        name: category.name,
      },
    });
  }
}
