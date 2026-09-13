import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
  ) {}
  async create(createPost: CreatePostDto) {
    const newPost = this.postRepository.create();
    newPost.content = createPost.content;
    newPost.author = createPost.authorId;

    return await this.postRepository.save(newPost);
  }
}
