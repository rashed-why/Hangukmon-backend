// src/auth/utils/google-token.helper.ts
import { UnauthorizedException } from '@nestjs/common';
import { OAuth2Client, TokenPayload } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function verifyGoogleToken(token: string): Promise<TokenPayload> {
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload) throw new UnauthorizedException('Invalid Google token');
    return payload;
  } catch (error) {
    console.error('Google token verification failed:', error?.message || error);
    throw new UnauthorizedException(
      `Invalid Google token: ${error?.message || 'Unknown error'}`,
    );
  }
}
