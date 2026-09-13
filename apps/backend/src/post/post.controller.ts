import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
} from '@nestjs/common';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { AuthenticatedRequest } from 'src/core/request/authenticated_request';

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
    }
  }
}
