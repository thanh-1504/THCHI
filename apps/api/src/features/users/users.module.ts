import { Module } from '@nestjs/common';
import { UserRepository } from './user.repository.js';
import { UsersService } from './users.service.js';

@Module({ providers: [UsersService, UserRepository], exports: [UsersService] })
export class UsersModule {}
