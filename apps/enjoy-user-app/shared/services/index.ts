export { default as apiClient } from './apiClient';

export class GpsSpoofingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GpsSpoofingError';
  }
}
