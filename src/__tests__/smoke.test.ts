import config from '../../app.config';

test('app config pins identity and Kids-safe permissions', () => {
  const c = config({ config: {} } as never);
  expect(c.ios?.bundleIdentifier).toBe('click.flyme.scribbit');
  expect(c.android?.permissions).toEqual(['android.permission.CAMERA']);
  expect(JSON.stringify(c)).not.toMatch(/NSUserTrackingUsageDescription|AdSupport/);
});
