import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../../user/services/user.service';
import { UserAccessTokenClaims } from '../dtos/auth-token-output.dto';
import { STRATEGY_JWT_AUTH } from '../constants/strategy.constant';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, STRATEGY_JWT_AUTH) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    const publicKey = configService.get<string>('JWT_SECRET');

    if (!publicKey) {
      throw new UnauthorizedException('Public key for JWT is not configured');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const user = await this.userService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }
    return user;
  }
}
