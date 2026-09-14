import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';
import { PageMetaDTO } from 'src/core/request/meta';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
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

  async likePost(postId: number, userId: number) {
    const post = await this.postRepository.findOne({
      where: { id: postId },
      relations: ['likedBy'],
    });

    if (!post) {
      throw new Error('Post not found');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const alreadyLiked = post.likedBy.some((u) => u.id === userId);
    if (alreadyLiked) {
      throw new Error('Post already liked');
    }

    post.likedBy.push(user);
    post.likesCount += 1;
    await this.postRepository.save(post);

    return { success: true, likesCount: post.likesCount };
  }

  async unlikePost(postId: number, userId: number) {
    const post = await this.postRepository.findOne({
      where: { id: postId },
      relations: ['likedBy'],
    });

    if (!post) {
      throw new Error('Post not found');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const likedIndex = post.likedBy.findIndex((u) => u.id === userId);
    if (likedIndex === -1) {
      throw new Error('Post not liked');
    }

    post.likedBy.splice(likedIndex, 1);
    post.likesCount -= 1;
    await this.postRepository.save(post);

    return { success: true, likesCount: post.likesCount };
  }
}
