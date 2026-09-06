import { PartialType } from '@nestjs/mapped-types';
import { RegistrationDTO } from './register';

export class UpdateUserDto extends PartialType(RegistrationDTO) {}
