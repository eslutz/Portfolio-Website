import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';

import { ClientPrincipal, CmsAuthService } from './cms-auth.service';
import { cmsAuthGuard } from './cms-auth.guard';

describe('cmsAuthGuard', () => {
  function runGuard(): Observable<boolean | UrlTree> {
    return TestBed.runInInjectionContext(
      () => cmsAuthGuard({} as never, {} as never) as Observable<boolean | UrlTree>
    );
  }

  it('allows the GitHub admin through', async () => {
    const principal: ClientPrincipal = {
      identityProvider: 'github',
      userId: '1',
      userDetails: 'eslutz',
      userRoles: ['authenticated', 'portfolio_admin'],
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CmsAuthService,
          useValue: {
            loadPrincipal: () => of(principal),
            isAdmin: () => true,
            signIn: vi.fn().mockName('signIn'),
          },
        },
      ],
    });

    const result = await firstValueFrom(runGuard());
    expect(result).toBe(true);
  });

  it('redirects an authenticated non-admin user away from the CMS', async () => {
    const principal: ClientPrincipal = {
      identityProvider: 'github',
      userId: '2',
      userDetails: 'someone-else',
      userRoles: ['authenticated'],
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CmsAuthService,
          useValue: {
            loadPrincipal: () => of(principal),
            isAdmin: () => false,
            signIn: vi.fn().mockName('signIn'),
          },
        },
      ],
    });

    const result = await firstValueFrom(runGuard());
    expect(result instanceof UrlTree).toBe(true);
  });

  it('starts GitHub sign-in when no principal is present', async () => {
    const signIn = vi.fn().mockName('signIn');

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CmsAuthService,
          useValue: {
            loadPrincipal: () => of(null),
            isAdmin: () => false,
            signIn,
          },
        },
      ],
    });

    const result = await firstValueFrom(runGuard());
    expect(result).toBe(false);
    expect(signIn).toHaveBeenCalled();
  });
});
