/**
 * Authentication middleware for JWT token validation and user context extraction
 * 
 * This module provides authentication functionality using AWS Cognito JWT tokens.
 * It validates tokens and extracts minimal user context (userId, firstName, trustScore)
 * to enforce privacy constraints by exposing only necessary fields to downstream services.
 */

import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { UserContext } from './types';

/**
 * Interface for authentication middleware operations
 */
export interface AuthMiddleware {
  /**
   * Validates a JWT token and extracts user context
   * 
   * @param token - The JWT token to validate (without 'Bearer ' prefix)
   * @returns A promise resolving to the user context
   * @throws {AuthenticationError} If the token is invalid, expired, or missing required claims
   */
  validateToken(token: string): Promise<UserContext>;
}

/**
 * Custom error for authentication failures
 */
export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

/**
 * Configuration for Cognito authentication
 */
export interface CognitoAuthConfig {
  /** AWS region where the Cognito User Pool is located */
  region: string;
  /** Cognito User Pool ID */
  userPoolId: string;
  /** Cognito App Client ID (optional, for additional validation) */
  clientId?: string;
}

/**
 * Implementation of AuthMiddleware using AWS Cognito
 */
export class CognitoAuthMiddleware implements AuthMiddleware {
  private readonly jwksClient: jwksClient.JwksClient;
  private readonly issuer: string;
  private readonly clientId?: string;

  /**
   * Creates a new CognitoAuthMiddleware instance
   * 
   * @param config - Configuration for Cognito authentication
   * 
   * @example
   * ```typescript
   * const authMiddleware = new CognitoAuthMiddleware({
   *   region: 'us-east-1',
   *   userPoolId: 'us-east-1_ABC123',
   *   clientId: 'abc123def456'
   * });
   * ```
   */
  constructor(config: CognitoAuthConfig) {
    const { region, userPoolId, clientId } = config;
    
    // Construct the JWKS URI for the Cognito User Pool
    const jwksUri = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}/.well-known/jwks.json`;
    
    // Initialize JWKS client for fetching public keys
    this.jwksClient = jwksClient({
      jwksUri,
      cache: true,
      cacheMaxAge: 600000, // Cache keys for 10 minutes
      rateLimit: true,
      jwksRequestsPerMinute: 10,
    });

    // Set the expected issuer for token validation
    this.issuer = `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`;
    this.clientId = clientId;
  }

  /**
   * Validates a JWT token and extracts user context
   * 
   * This method:
   * 1. Fetches the public key from Cognito JWKS endpoint
   * 2. Verifies the JWT signature and standard claims (exp, iss, aud)
   * 3. Extracts only userId, firstName, and trustScore from the token
   * 4. Enforces privacy by not exposing other claims to downstream services
   * 
   * @param token - The JWT token to validate (without 'Bearer ' prefix)
   * @returns A promise resolving to the user context with only userId, firstName, and trustScore
   * @throws {AuthenticationError} If the token is invalid, expired, or missing required claims
   * 
   * @example
   * ```typescript
   * try {
   *   const userContext = await authMiddleware.validateToken(token);
   *   console.log(userContext); // { userId: '123', firstName: 'John', trustScore: 85 }
   * } catch (error) {
   *   console.error('Authentication failed:', error.message);
   * }
   * ```
   */
  async validateToken(token: string): Promise<UserContext> {
    try {
      // Decode the token header to get the key ID (kid)
      const decoded = jwt.decode(token, { complete: true });
      
      if (!decoded || typeof decoded === 'string') {
        throw new AuthenticationError('Invalid token format');
      }

      const { header } = decoded;
      
      if (!header.kid) {
        throw new AuthenticationError('Token missing key ID');
      }

      // Fetch the signing key from JWKS endpoint
      const key = await this.getSigningKey(header.kid);

      // Verify the token signature and claims
      const payload = jwt.verify(token, key, {
        issuer: this.issuer,
        ...(this.clientId && { audience: this.clientId }),
      }) as jwt.JwtPayload;

      // Extract user context from token claims
      return this.extractUserContext(payload);
    } catch (error) {
      if (error instanceof AuthenticationError) {
        throw error;
      }
      
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Token has expired');
      }
      
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError(`Invalid token: ${error.message}`);
      }
      
      throw new AuthenticationError('Token validation failed');
    }
  }

  /**
   * Fetches the signing key from the JWKS endpoint
   * 
   * @param kid - The key ID from the token header
   * @returns A promise resolving to the public key
   * @throws {AuthenticationError} If the key cannot be fetched
   */
  private async getSigningKey(kid: string): Promise<string> {
    try {
      const key = await this.jwksClient.getSigningKey(kid);
      return key.getPublicKey();
    } catch (error) {
      throw new AuthenticationError('Failed to fetch signing key');
    }
  }

  /**
   * Extracts user context from JWT payload
   * 
   * This method enforces the privacy constraint by extracting only:
   * - userId (from 'sub' claim)
   * - firstName (from 'given_name' or 'name' claim)
   * - trustScore (from custom 'custom:trustScore' claim)
   * 
   * All other claims are intentionally ignored to prevent downstream services
   * from accessing sensitive user information.
   * 
   * @param payload - The decoded JWT payload
   * @returns User context with only userId, firstName, and trustScore
   * @throws {AuthenticationError} If required claims are missing
   */
  private extractUserContext(payload: jwt.JwtPayload): UserContext {
    // Extract userId from 'sub' claim (standard JWT claim for subject/user ID)
    const userId = payload.sub;
    if (!userId || typeof userId !== 'string') {
      throw new AuthenticationError('Token missing user ID (sub claim)');
    }

    // Extract firstName from 'given_name' or 'name' claim
    // Cognito typically uses 'given_name' for first name
    const givenName: unknown = payload.given_name;
    const name: unknown = payload.name;
    const firstNameValue = givenName ?? name;
    if (!firstNameValue || typeof firstNameValue !== 'string') {
      throw new AuthenticationError('Token missing first name (given_name or name claim)');
    }
    const firstName: string = firstNameValue;

    // Extract trustScore from custom claim
    // Cognito custom attributes are prefixed with 'custom:'
    const trustScoreValue: unknown = payload['custom:trustScore'];
    let trustScore: number;

    if (trustScoreValue === undefined || trustScoreValue === null) {
      throw new AuthenticationError('Token missing trust score (custom:trustScore claim)');
    }

    // Parse trustScore as number (it may be stored as string in JWT)
    if (typeof trustScoreValue === 'number') {
      trustScore = trustScoreValue;
    } else if (typeof trustScoreValue === 'string') {
      trustScore = parseFloat(trustScoreValue);
      if (isNaN(trustScore)) {
        throw new AuthenticationError('Invalid trust score format');
      }
    } else {
      throw new AuthenticationError('Invalid trust score type');
    }

    // Return sanitized user context with only the three allowed fields
    return {
      userId,
      firstName,
      trustScore,
    };
  }
}

/**
 * Helper function to extract token from Authorization header
 * 
 * @param authHeader - The Authorization header value (e.g., "Bearer eyJhbGc...")
 * @returns The extracted token without the 'Bearer ' prefix
 * @throws {AuthenticationError} If the header is missing or malformed
 * 
 * @example
 * ```typescript
 * const token = extractTokenFromHeader('Bearer eyJhbGc...');
 * // Returns: 'eyJhbGc...'
 * ```
 */
export function extractTokenFromHeader(authHeader: string | undefined): string {
  if (!authHeader) {
    throw new AuthenticationError('Missing Authorization header');
  }

  const parts = authHeader.split(' ');
  
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    throw new AuthenticationError('Invalid Authorization header format. Expected: Bearer <token>');
  }

  return parts[1];
}
