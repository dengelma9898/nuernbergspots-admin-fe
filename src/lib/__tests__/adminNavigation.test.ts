import { describe, expect, it } from 'vitest';

import { adminNavGroups, buildBreadcrumbs, isNavItemActive } from '@/lib/adminNavigation';

describe('adminNavigation', () => {
  it('marks dashboard as active for root path', () => {
    expect(
      isNavItemActive('/', {
        label: 'Dashboard',
        href: '/dashboard',
        icon: {} as never,
        match: 'exact',
      })
    ).toBe(true);
  });

  it('builds breadcrumbs for nested routes', () => {
    expect(buildBreadcrumbs('/events/0123456789abcdef01234567/copy')).toEqual([
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Events', href: '/events' },
      { label: 'Detail', href: '/events/0123456789abcdef01234567' },
      { label: 'Kopieren' },
    ]);
  });

  it('excludes curated-spots settings from curated-spots nav match', () => {
    expect(
      isNavItemActive('/curated-spots/settings', {
        label: 'Kuratierte Spots',
        href: '/curated-spots',
        icon: {} as never,
      })
    ).toBe(false);
  });

  it('does not mark curated-spots nav active on kids-spots routes', () => {
    const curatedItem = {
      label: 'Kuratierte Spots',
      href: '/curated-spots',
      icon: {} as never,
    };
    expect(isNavItemActive('/kids-spots', curatedItem)).toBe(false);
    expect(isNavItemActive('/kids-spots/abc/edit', curatedItem)).toBe(false);
  });

  it('marks kids-spots nav active for list and sub routes', () => {
    const kidsItem = { label: 'Kids-Spots', href: '/kids-spots', icon: {} as never };
    expect(isNavItemActive('/kids-spots', kidsItem)).toBe(true);
    expect(isNavItemActive('/kids-spots/new', kidsItem)).toBe(true);
    expect(isNavItemActive('/curated-spots', kidsItem)).toBe(false);
  });

  it('lists the kids-spots route in the sidebar and builds its breadcrumbs', () => {
    expect(adminNavGroups.flatMap(g => g.items).some(i => i.href === '/kids-spots')).toBe(true);
    expect(buildBreadcrumbs('/kids-spots/new')).toEqual([
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Kids-Spots', href: '/kids-spots' },
      { label: 'Neu' },
    ]);
  });

  it('lists the christmas-markets route in the sidebar and builds its breadcrumbs', () => {
    expect(adminNavGroups.flatMap(g => g.items).some(i => i.href === '/christmas-markets')).toBe(
      true
    );
    expect(buildBreadcrumbs('/christmas-markets/new')).toEqual([
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Weihnachtsmärkte', href: '/christmas-markets' },
      { label: 'Neu' },
    ]);
    const item = { label: 'Weihnachtsmärkte', href: '/christmas-markets', icon: {} as never };
    expect(isNavItemActive('/christmas-markets/m1/edit', item)).toBe(true);
    expect(isNavItemActive('/kids-spots', item)).toBe(false);
  });
});
