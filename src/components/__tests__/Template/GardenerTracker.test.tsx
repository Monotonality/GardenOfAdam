import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as gardenerLib from '@/lib/gardener';
import GardenerTracker from '../../Template/GardenerTracker';

describe('GardenerTracker', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('tracks pageviews and flushes engagement when tracking is allowed', () => {
    vi.useFakeTimers();
    vi.spyOn(gardenerLib, 'isTrackingAllowed').mockReturnValue(true);
    vi.spyOn(gardenerLib, 'computeScrollPercent').mockReturnValue(75);
    const pvSpy = vi
      .spyOn(gardenerLib, 'trackPageview')
      .mockResolvedValue(undefined);
    const engSpy = vi
      .spyOn(gardenerLib, 'trackEngagement')
      .mockResolvedValue(undefined);

    const { unmount } = render(<GardenerTracker />);

    expect(pvSpy).toHaveBeenCalledTimes(1);
    expect(pvSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        p_path: '/',
      }),
    );

    vi.advanceTimersByTime(4000);
    unmount();

    expect(engSpy).toHaveBeenCalledTimes(1);
    expect(engSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        p_engaged_seconds: 4,
        p_max_scroll_pct: 75,
      }),
    );
  });

  it('does not track when tracking is disallowed', () => {
    vi.spyOn(gardenerLib, 'isTrackingAllowed').mockReturnValue(false);
    const pvSpy = vi
      .spyOn(gardenerLib, 'trackPageview')
      .mockResolvedValue(undefined);

    render(<GardenerTracker />);
    expect(pvSpy).not.toHaveBeenCalled();
  });
});
