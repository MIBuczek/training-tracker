import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  getHealth() {
    return { service: 'training-tracker-api', status: 'ok' };
  }
}
