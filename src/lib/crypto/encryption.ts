/**
 * Simple encryption/decryption for API keys
 * Note: In production, use a proper encryption library like crypto-js or node's crypto
 * For now, we'll use base64 encoding as a placeholder
 * TODO: Implement proper AES encryption in production
 */

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "aurora-default-key-change-in-production";

/**
 * Encrypt an API key
 * @param apiKey - The plain text API key
 * @returns Encrypted string
 */
export function encryptAPIKey(apiKey: string): string {
  // TODO: Replace with proper AES encryption
  // For now, using base64 encoding as placeholder
  if (typeof window !== 'undefined') {
    return btoa(apiKey);
  } else {
    return Buffer.from(apiKey).toString('base64');
  }
}

/**
 * Decrypt an API key
 * @param encryptedKey - The encrypted API key
 * @returns Decrypted plain text API key
 */
export function decryptAPIKey(encryptedKey: string): string {
  // TODO: Replace with proper AES decryption
  // For now, using base64 decoding as placeholder
  try {
    if (typeof window !== 'undefined') {
      return atob(encryptedKey);
    } else {
      return Buffer.from(encryptedKey, 'base64').toString('utf-8');
    }
  } catch (error) {
    console.error('Failed to decrypt API key:', error);
    return '';
  }
}

/**
 * Mask an API key for display (show only first and last 4 characters)
 * @param apiKey - The plain text API key
 * @returns Masked API key
 */
export function maskAPIKey(apiKey: string): string {
  if (!apiKey || apiKey.length < 8) {
    return '••••••••';
  }
  
  const start = apiKey.substring(0, 4);
  const end = apiKey.substring(apiKey.length - 4);
  const middle = '•'.repeat(Math.min(apiKey.length - 8, 20));
  
  return `${start}${middle}${end}`;
}

/**
 * Validate API key format
 * @param apiKey - The API key to validate
 * @param provider - The provider (openrouter, openai, etc.)
 * @returns true if format is valid
 */
export function validateAPIKeyFormat(apiKey: string, provider: string): boolean {
  if (!apiKey || apiKey.trim().length === 0) {
    return false;
  }

  switch (provider) {
    case 'openrouter':
      // OpenRouter keys typically start with 'sk-or-'
      return apiKey.startsWith('sk-or-') && apiKey.length > 20;
    case 'openai':
      // OpenAI keys start with 'sk-'
      return apiKey.startsWith('sk-') && apiKey.length > 20;
    case 'anthropic':
      // Anthropic keys start with 'sk-ant-'
      return apiKey.startsWith('sk-ant-') && apiKey.length > 20;
    default:
      // Generic validation: at least 20 characters
      return apiKey.length >= 20;
  }
}
