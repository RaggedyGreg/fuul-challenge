import { Module } from '@nestjs/common';
import { CheckoutModule } from './checkout/checkout.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [CheckoutModule, ProductsModule],
})
export class AppModule {}
