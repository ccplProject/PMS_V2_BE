import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApproverGuard } from './approver.guard';

function ctx(body: any, user: any, roles?: number[]) {
  const handler = () => 0;
  if (roles) Reflect.defineMetadata('approverRoles', roles, handler);
  return { switchToHttp: () => ({ getRequest: () => ({ method: 'POST', url: '/x', body, user }) }), getHandler: () => handler } as any;
}
const repo = (held: number[]) => ({ count: jest.fn(async ({ where }) => (Array.isArray(where) ? where : [where]).filter(w => held.includes(w.EmpRoleID)).length) }) as any;

describe('ApproverGuard', () => {
  afterEach(() => delete process.env.APPROVER_CHECK);

  it('warn (default) never blocks, even on mismatch', async () => {
    const g = new ApproverGuard(repo([]), new Reflector());
    expect(await g.canActivate(ctx({ EMP_CODE: 99, Priority: 13 }, { userId: 5 }))).toBe(true);
  });
  describe('enforce', () => {
    beforeEach(() => { process.env.APPROVER_CHECK = 'enforce'; });
    it('blocks impersonation (EMP_CODE != token user)', async () => {
      const g = new ApproverGuard(repo([13]), new Reflector());
      await expect(g.canActivate(ctx({ EMP_CODE: 99, Priority: 13 }, { userId: 5 }))).rejects.toBeInstanceOf(ForbiddenException);
    });
    it('blocks a user who does not hold the role of the Priority', async () => {
      const g = new ApproverGuard(repo([10]), new Reflector());
      await expect(g.canActivate(ctx({ EMP_CODE: 5, Priority: 13 }, { userId: 5 }))).rejects.toBeInstanceOf(ForbiddenException);
    });
    it('allows the right user with the right role', async () => {
      const g = new ApproverGuard(repo([13]), new Reflector());
      expect(await g.canActivate(ctx({ EMP_CODE: 5, Priority: 13 }, { userId: 5 }))).toBe(true);
    });
    it('uses USER_CODE for finance screens and @ApproverRoles for HOD routes', async () => {
      const g = new ApproverGuard(repo([7]), new Reflector());
      expect(await g.canActivate(ctx({ USER_CODE: 5 }, { userId: 5 }, [7]))).toBe(true);
      await expect(g.canActivate(ctx({ USER_CODE: 5 }, { userId: 5 }, [9]))).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
