import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpException,
  HttpStatus,
  UnauthorizedException,
  Req,
} from '@nestjs/common';
import { UserService } from './user.service';
import { RegistrationDTO } from './dto/register';
import * as bcrypt from 'bcrypt';
import { QueryFailedError } from 'typeorm';
import { SkipAuth } from 'src/core/decorators/skip_auth';
import { SignInDTO } from './dto/sign_in';
import { FollowUserDTO } from './dto/follow';
import { AuthenticatedRequest } from 'src/core/request/authenticated_request';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('/register')
  @SkipAuth()
  async register(@Body() regDTO: RegistrationDTO) {
    const salt = bcrypt.genSaltSync(10);
    regDTO.password = bcrypt.hashSync(regDTO.password, salt);
    try {
      return await this.userService.create(regDTO);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const { code } = error.driverError;
        switch (code) {
          case '23505':
            throw new HttpException(
              'Username already exists',
              HttpStatus.CONFLICT,
            );
          default:
            console.error(error);
        }
      }
      throw error;
    }
  }

  @Post('/sign-in')
  @SkipAuth()
  async signIn(@Body() signInDTO: SignInDTO) {
    const res = await this.userService.findByUsernamePassword(
      signInDTO.username,
      signInDTO.password,
    );
    if (res == null) {
      throw new UnauthorizedException('Invalid username or password');
    }

    return {
      token: res,
    };
  }

  @Post('/follow')
  async follow(
    @Body() newFollowDTO: FollowUserDTO,
    @Req() req: AuthenticatedRequest,
  ) {
    const followerId = req.user.id;
    const followingId = newFollowDTO.userId;

    if(followerId === followingId) {
      throw new HttpException(
        'You cannot follow yourself',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      await this.userService.follow(followerId, followingId);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const { code } = error.driverError;
        switch (code) {
          case '23505':
            throw new HttpException('user id not found', HttpStatus.CONFLICT);
          case '23503':
            throw new HttpException(
              'user already following user',
              HttpStatus.CONFLICT,
            );
          default:
            console.error(error);
        }
      }
      throw error;
    }
    return {
      messages: 'Successfully followed user with id ' + followingId,
    };
  }
}
