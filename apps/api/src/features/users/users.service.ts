import { Injectable } from '@nestjs/common';
import type { Tx } from '../../prisma/transaction-runner.js';
import { UserRepository } from './user.repository.js';
import type { NewUser, User } from './users.types.js';

@Injectable()
export class UsersService {
  constructor(private readonly users: UserRepository) {}

  existsByEmail(email: string): Promise<boolean> {
    return this.users.existsByEmail(email);
  }

  create(tx: Tx, data: NewUser): Promise<User | null> {
    return this.users.create(tx, data);
  }
}
