import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule } from '@nestjs/config';
import { databaseConfig } from './config/database.config';
import { redisConfig } from './config/redis.config';
import { User } from './entities/user.entity';
import { Transaction } from './entities/transaction.entity';
import { BalanceService } from './services/balance.service';
import { BalanceController } from './controllers/balance.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(databaseConfig),
    TypeOrmModule.forFeature([User, Transaction]),
    CacheModule.register(redisConfig),
  ],
  controllers: [BalanceController],
  providers: [BalanceService],
})
export class AppModule {}
