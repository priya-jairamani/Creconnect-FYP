import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard, IS_PUBLIC_KEY } from './jwt.guard';

// Helper to create a minimal mock ExecutionContext
function makeContext(isPublic: boolean | undefined): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ headers: {} }),
      getResponse: () => ({}),
    }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let reflector: jest.Mocked<Reflector>;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: jest.fn(),
    } as unknown as jest.Mocked<Reflector>;

    guard = new JwtAuthGuard(reflector);
  });

  it('allows access to routes decorated with @Public()', () => {
    reflector.getAllAndOverride.mockReturnValue(true);

    const context = makeContext(true);
    const result = guard.canActivate(context);

    expect(result).toBe(true);
    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(IS_PUBLIC_KEY, [
      expect.anything(),
      expect.anything(),
    ]);
  });

  it('delegates to passport JWT strategy for protected routes', () => {
    reflector.getAllAndOverride.mockReturnValue(false);

    // Spy on the parent canActivate; it will throw because no real JWT is set up
    // We just verify it is called (not returning true directly)
    const superSpy = jest
      .spyOn(Object.getPrototypeOf(JwtAuthGuard.prototype), 'canActivate')
      .mockImplementation(() => true);

    const context = makeContext(false);
    const result = guard.canActivate(context);

    expect(result).toBe(true);
    expect(superSpy).toHaveBeenCalledWith(context);

    superSpy.mockRestore();
  });

  it('passes UnauthorizedException through from passport when token is invalid', () => {
    reflector.getAllAndOverride.mockReturnValue(false);

    const superSpy = jest
      .spyOn(Object.getPrototypeOf(JwtAuthGuard.prototype), 'canActivate')
      .mockImplementation(() => {
        throw new UnauthorizedException('Unauthorized');
      });

    const context = makeContext(false);

    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);

    superSpy.mockRestore();
  });

  it('IS_PUBLIC_KEY is the correct metadata key string', () => {
    expect(IS_PUBLIC_KEY).toBe('isPublic');
  });
});
