import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { User } from '../entities/user.entity';
import { Transaction, TransactionAction } from '../entities/transaction.entity';
import { DebitBalanceDto, CreditBalanceDto, GetBalanceDto, GetTransactionHistoryDto } from '../dto/balance.dto';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    private dataSource: DataSource,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async getUserBalance(userId: number): Promise<{ balance: number; userId: number }> {
    // Проверяем кеш
    const cacheKey = `user_balance_${userId}`;
    const cachedBalance = await this.cacheManager.get<number>(cacheKey);
    
    if (cachedBalance !== undefined) {
      return { balance: cachedBalance, userId };
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Кешируем баланс на 5 минут
    await this.cacheManager.set(cacheKey, user.balance, 300000);

    return { balance: user.balance, userId };
  }

  async debitBalance(userId: number, debitDto: DebitBalanceDto): Promise<{ success: boolean; newBalance: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Получаем пользователя с блокировкой строки
      const user = await queryRunner.manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' }
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Проверяем достаточность средств
      if (user.balance < debitDto.amount) {
        throw new BadRequestException('Insufficient balance');
      }

      // Создаем транзакцию списания
      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        action: TransactionAction.DEBIT,
        amount: debitDto.amount,
        description: debitDto.description || 'Balance debit',
      });

      await queryRunner.manager.save(transaction);

      // Обновляем баланс
      user.balance -= debitDto.amount;
      await queryRunner.manager.save(user);

      await queryRunner.commitTransaction();

      // Очищаем кеш
      await this.cacheManager.del(`user_balance_${userId}`);

      return { success: true, newBalance: user.balance };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async creditBalance(userId: number, creditDto: CreditBalanceDto): Promise<{ success: boolean; newBalance: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Получаем пользователя с блокировкой строки
      const user = await queryRunner.manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' }
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Создаем транзакцию пополнения
      const transaction = queryRunner.manager.create(Transaction, {
        userId,
        action: TransactionAction.CREDIT,
        amount: creditDto.amount,
        description: creditDto.description || 'Balance credit',
      });

      await queryRunner.manager.save(transaction);

      // Обновляем баланс
      user.balance += creditDto.amount;
      await queryRunner.manager.save(user);

      await queryRunner.commitTransaction();

      // Очищаем кеш
      await this.cacheManager.del(`user_balance_${userId}`);

      return { success: true, newBalance: user.balance };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getTransactionHistory(userId: number, query: GetTransactionHistoryDto): Promise<{
    transactions: Transaction[];
    total: number;
    page: number;
    limit: number;
  }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const [transactions, total] = await this.transactionRepository.findAndCount({
      where: { userId },
      order: { ts: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    return {
      transactions,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async recalculateBalance(userId: number): Promise<{ success: boolean; newBalance: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await queryRunner.manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' }
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      // Пересчитываем баланс на основе всех транзакций
      const transactions = await queryRunner.manager.find(Transaction, {
        where: { userId },
        order: { ts: 'ASC' }
      });

      let calculatedBalance = 0;
      for (const transaction of transactions) {
        if (transaction.action === TransactionAction.CREDIT) {
          calculatedBalance += transaction.amount;
        } else if (transaction.action === TransactionAction.DEBIT) {
          calculatedBalance -= transaction.amount;
        }
      }

      // Обновляем баланс
      user.balance = calculatedBalance;
      await queryRunner.manager.save(user);

      await queryRunner.commitTransaction();

      // Очищаем кеш
      await this.cacheManager.del(`user_balance_${userId}`);

      return { success: true, newBalance: calculatedBalance };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
