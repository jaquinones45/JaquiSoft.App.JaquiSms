import { describe, expect, it } from 'vitest';
import { compareVersions, isNewerVersion, parseVersion } from '@/lib/semver';

describe('parseVersion', () => {
  it('parsea versiones semver con y sin prerelease', () => {
    expect(parseVersion('1.2.3')).toEqual({ major: 1, minor: 2, patch: 3, prerelease: null });
    expect(parseVersion('2.0.0-beta.1')).toEqual({
      major: 2,
      minor: 0,
      patch: 0,
      prerelease: 'beta.1',
    });
    expect(parseVersion('v1.2.3')).toBeNull();
    expect(parseVersion('1.2')).toBeNull();
  });
});

describe('compareVersions', () => {
  it('compara números de versión', () => {
    expect(compareVersions('1.0.0', '1.0.1')).toBeLessThan(0);
    expect(compareVersions('1.10.0', '1.9.9')).toBeGreaterThan(0);
    expect(compareVersions('2.0.0', '2.0.0')).toBe(0);
  });

  it('considera la versión estable superior a su prerelease', () => {
    expect(compareVersions('1.0.0', '1.0.0-beta.1')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0-beta.1', '1.0.0-beta.2')).toBeLessThan(0);
  });

  it('devuelve 0 ante entradas inválidas', () => {
    expect(compareVersions('bad', '1.0.0')).toBe(0);
  });

  it('expone isNewerVersion', () => {
    expect(isNewerVersion('1.1.0', '1.0.0')).toBe(true);
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false);
  });
});
