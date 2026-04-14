import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { CheckoutService } from './checkout.service';
import { ScanItemDto } from './dto/scan-item.dto';

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  /** Create a new checkout session, returns a session ID the client must use
   *  for all subsequent scan / remove / total calls. */
  @Post('sessions')
  @HttpCode(HttpStatus.CREATED)
  createSession(): { sessionId: string } {
    return { sessionId: this.checkoutService.createSession() };
  }

  /** Add one item to the cart. */
  @Post('sessions/:sessionId/scan')
  @HttpCode(HttpStatus.NO_CONTENT)
  scan(@Param('sessionId') sessionId: string, @Body() dto: ScanItemDto): void {
    this.checkoutService.scan(sessionId, dto.productCode);
  }

  /** Remove one instance of the given product from the cart. */
  @Delete('sessions/:sessionId/items/:productCode')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('sessionId') sessionId: string, @Param('productCode') productCode: string): void {
    this.checkoutService.remove(sessionId, productCode);
  }

  /** Calculate and return the current cart total. */
  @Get('sessions/:sessionId/total')
  total(@Param('sessionId') sessionId: string) {
    return this.checkoutService.total(sessionId);
  }
}
