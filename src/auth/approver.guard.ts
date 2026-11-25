import { CanActivate, ExecutionContext, ForbiddenException, Injectable, Logger, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MSTEMPROLEDEFINE } from '../entity/MSTEMPROLEDEFINE.entity';

/** Route must be called by a user holding one of these EmpRoleID values (e.g. @ApproverRoles(7) = HOD). */
export const ApproverRoles = (...roleIds: number[]) => SetMetadata('approverRoles', roleIds);

/**
 * Checks that the logged-in user really holds the role that is trying to approve/reject
 * (body.Priority == EmpRoleID for the channel levels 9..13) and that body.EMP_CODE is the caller.
 *
 * APPROVER_CHECK=off     -> do nothing
 * APPROVER_CHECK=warn    -> (default) only log mismatches, behaviour unchanged  <- safe for the live site
 * APPROVER_CHECK=enforce -> reject with 403 on mismatch (switch on after watching the warnings for a few days)
 */
@Injectable()
export class ApproverGuard implements CanActivate {
  private readonly logger = new Logger('ApproverGuard');
  constructor(
    @InjectRepository(MSTEMPROLEDEFINE) private readonly roles: Repository<MSTEMPROLEDEFINE>,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const mode = process.env.APPROVER_CHECK || 'warn';
    if (mode === 'off') return true;
    const req = context.switchToHttp().getRequest();
    const user = req.user;
    const body = req.body || {};
    if (!user || user.userId == null) return true; // auth guard decides; nothing to compare with

    const problems: string[] = [];
    // identity field differs per screen: EMP_CODE (proposal/travel/fellow channel) or USER_CODE (finance approvals)
    const claimed = body.EMP_CODE != null ? body.EMP_CODE : body.USER_CODE;
    if (claimed != null && claimed !== '' && Number(claimed) !== Number(user.userId)) {
      problems.push(`caller id ${claimed} != token user ${user.userId}`);
    }
    const needRoles: number[] = this.reflector.get<number[]>('approverRoles', context.getHandler());
    if (needRoles && needRoles.length) {
      const holds = await this.roles.count({ where: needRoles.map(r => ({ UserId: Number(user.userId), EmpRoleID: r })) });
      if (!holds) problems.push(`user ${user.userId} holds none of roles ${needRoles.join('/')}`);
    }
    if (body.Priority != null) {
      const has = await this.roles.count({ where: { UserId: Number(user.userId), EmpRoleID: Number(body.Priority) } });
      if (!has) problems.push(`user ${user.userId} does not hold role ${body.Priority}`);
    }
    if (problems.length === 0) return true;
    this.logger.warn(`${req.method} ${req.url} TRAN_NO=${body.TRAN_NO}: ${problems.join('; ')}`);
    if (mode === 'enforce') throw new ForbiddenException('You are not allowed to perform this approval');
    return true;
  }
}
