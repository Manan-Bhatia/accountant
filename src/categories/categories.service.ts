import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(userId: number, name: string): Promise<Category> {
    const category = this.categoriesRepository.create({
      name,
      userId,
    });
    return this.categoriesRepository.save(category);
  }

  async findAll(userId: number): Promise<Category[]> {
    return this.categoriesRepository.find({
      where: { userId },
      order: { name: 'ASC' },
    });
  }

  async findById(userId: number, id: number): Promise<Category | null> {
    return this.categoriesRepository.findOne({
      where: { id, userId },
    });
  }

  async findByName(userId: number, name: string): Promise<Category | null> {
    return this.categoriesRepository.findOne({
      where: { userId, name },
    });
  }

  async findByNameCaseInsensitive(
    userId: number,
    name: string,
  ): Promise<Category | null> {
    const categories = await this.categoriesRepository.find({
      where: { userId },
    });
    return (
      categories.find((c) => c.name.toLowerCase() === name.toLowerCase()) ||
      null
    );
  }

  async findOrCreate(userId: number, name: string): Promise<Category> {
    let category = await this.findByNameCaseInsensitive(userId, name);
    if (!category) {
      category = await this.create(userId, name);
    }
    return category;
  }

  async delete(userId: number, id: number): Promise<void> {
    const category = await this.findById(userId, id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    await this.categoriesRepository.remove(category);
  }
}
