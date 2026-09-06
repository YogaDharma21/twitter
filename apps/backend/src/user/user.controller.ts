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
} from '@nestjs/common';
import { UserService } from './user.service';
import { RegistrationDTO } from './dto/register';
import * as bcrypt from 'bcrypt';
import { QueryFailedError } from 'typeorm';
import { SkipAuth } from 'src/core/decorators/skip_auth';
import { SignInDTO } from './dto/sign_in';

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
}
