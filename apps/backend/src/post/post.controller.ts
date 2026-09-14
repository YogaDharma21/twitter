import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Query,
} from '@nestjs/common';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { AuthenticatedRequest } from 'src/core/request/authenticated_request';
import { PageMetaDTO } from 'src/core/request/meta';

@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post('/create')
  async create(
    @Body() createPost: CreatePostDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user.id;
    createPost.authorId = userId;

    try {
      const result = await this.postService.create(createPost);
      return {
        content: result.content,
        likeCount: result.likesCount,
        createdAt: result.createdAt,
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  @Get('/feed')
  async getFeed(@Query() query: PageMetaDTO, @Req() req: AuthenticatedRequest) {
    const userId = req.user.id;
    try {
      const result = await this.postService.getFeed(userId, query);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  @Post('/:id/like')
  async likePost(
    @Param('id') postId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user.id;
    try {
      const result = await this.postService.likePost(Number(postId), userId);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  @Post('/:id/unlike')
  async unlikePost(
    @Param('id') postId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user.id;
    try {
      const result = await this.postService.unlikePost(Number(postId), userId);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}
