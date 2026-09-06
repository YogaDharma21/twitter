import { Injectable } from '@nestjs/common';
import { RegistrationDTO } from './dto/register';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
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
}
