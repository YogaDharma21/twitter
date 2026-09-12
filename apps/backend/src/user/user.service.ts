import { HttpException, Injectable } from '@nestjs/common';
import { RegistrationDTO } from './dto/register';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { SignInDTO } from './dto/sign_in';
import * as bcrypt from 'bcrypt';
import { AuthService } from 'src/auth/auth.service';
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private authService: AuthService,
  ) {}
  async create(regDTO: RegistrationDTO) {
    const newUser = this.userRepository.create();
    newUser.email = regDTO.email;
    newUser.username = regDTO.username;
    newUser.password = regDTO.password;
    const result = await this.userRepository.save(newUser);
    return {
      username: result.username,
      email: result.email,
    };
  }

  async findByUsernamePassword(username: string, password: string) {
    const user = await this.userRepository.findOneBy({ username: username });
    if (!user) {
      return null;
    }

    const isMatched = bcrypt.compareSync(password, user.password);
    if (!isMatched) {
      return null;
    }

    return this.authService.generateToken(user.id, user.username);
  }

  async follow(followerId: number, followingId: number) {
    return await this.userRepository.query(
      'INSERT INTO twitter.relations(follower_id, following_id) VALUES ($1, $2)',
      [followerId, followingId],
    );
  }

  async unfollow(followerId: number, followingId: number) {
    return await this.userRepository.query(
      'DELETE FROM twitter.relations WHERE follower_id = $1 AND following_id = $2',
      [followerId, followingId],
    );
  }
}
