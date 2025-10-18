import { Controller, Get, Post, Body, Param, Query, ValidationPipe, UsePipes, HttpCode, HttpStatus } from '@nestjs/common';
import { BalanceService } from '../services/balance.service';
import { DebitBalanceDto, CreditBalanceDto, GetBalanceDto, GetTransactionHistoryDto } from '../dto/balance.dto';

@Controller('balance')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get(':userId')
  @HttpCode(HttpStatus.OK)
  async getBalance(@Param('userId') userId: number) {
    return this.balanceService.getUserBalance(userId);
  }

  @Post(':userId/debit')
  @HttpCode(HttpStatus.OK)
  async debitBalance(
    @Param('userId') userId: number,
    @Body() debitDto: DebitBalanceDto,
  ) {
    return this.balanceService.debitBalance(userId, debitDto);
  }

  @Post(':userId/credit')
  @HttpCode(HttpStatus.OK)
  async creditBalance(
    @Param('userId') userId: number,
    @Body() creditDto: CreditBalanceDto,
  ) {
    return this.balanceService.creditBalance(userId, creditDto);
  }

  @Get(':userId/transactions')
  @HttpCode(HttpStatus.OK)
  async getTransactionHistory(
    @Param('userId') userId: number,
    @Query() query: GetTransactionHistoryDto,
  ) {
    return this.balanceService.getTransactionHistory(userId, query);
  }

  @Post(':userId/recalculate')
  @HttpCode(HttpStatus.OK)
  async recalculateBalance(@Param('userId') userId: number) {
    return this.balanceService.recalculateBalance(userId);
  }
}
