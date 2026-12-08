import { describe, expect, it } from 'vitest';

import { NAV_ICONS } from '../nav-icons';

import { NAV_ITEMS, SYSTEM_NAV_ITEMS } from '@/lib/constants';

describe('sidebar navigation icons', () => {
  it.each([...NAV_ITEMS, ...SYSTEM_NAV_ITEMS].map((i) => [i.label, i.icon]))(
    '%s has an icon (%s)',
    (_label, icon) => {
      expect(NAV_ICONS[icon as string]).toBeDefined();
    },
  );
});
