import { IsNumber, IsPositive, IsEnum, IsOptional, IsString, Min } from 'class-validator';
import { TransactionAction } from '../entities/transaction.entity';

export class DebitBalanceDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreditBalanceDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class GetBalanceDto {
  @IsNumber()
  @Min(1)
  userId: number;
}

export class GetTransactionHistoryDto {
  @IsNumber()
  @Min(1)
  userId: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}
