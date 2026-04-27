import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'iMeeting Backend API',
      timestamp: new Date().toISOString(),
    };
  }
}
