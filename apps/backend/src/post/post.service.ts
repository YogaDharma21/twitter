import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';
import { PageMetaDTO } from 'src/core/request/meta';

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

    const result = await this.postRepository.save(newPost);
    const query =
      'INSERT INTO twitter.feeds (user_id, post_id) SELECT follower_id AS user_id, $1 FROM twitter.relations WHERE following_id = $2';
    this.postRepository
      .query(query, [result.id, createPost.authorId])
      .then(() => console.log('post shared'));
    return result;
  }

  async getFeed(userId: number, pageMeta: PageMetaDTO) {
    const query = this.postRepository
      .createQueryBuilder('posts')
      .innerJoin('feeds', 'f', 'f.post_id = posts.id')
      .leftJoin('posts.author', 'author')
      .select([
        'author.id AS author',
        'posts.content AS content',
        'posts.likesCount AS likesCount',
        'posts.createdAt AS createdAt',
      ])
      .where('f.user_id = :id', { id: userId })
      .skip((pageMeta.page - 1) * pageMeta.limit)
      .take(pageMeta.limit);

    const result = await query.getRawMany();

    return result;
  }
}
