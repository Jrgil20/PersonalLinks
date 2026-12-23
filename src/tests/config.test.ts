import { describe, it, expect } from 'vitest';
import {
  personalInfo,
  socialLinks,
  siteConfig,
  themeConfig,
  validateConfig,
  assertValidConfig,
  getContactEmail,
  getSameAsLinks,
  isValidEmail,
  isValidSocialUrl,
  isHttpsUrl,
  type PersonalSiteConfig,
  type SocialLink
} from '../config/personal';
import { getIcon, isSocialIcon, socialIcons } from '../components/icons';

const validConfig = (): PersonalSiteConfig => ({
  personalInfo: { ...personalInfo },
  socialLinks: socialLinks.map((link) => ({ ...link })),
  siteConfig: { ...siteConfig },
  themeConfig: {
    colors: { ...themeConfig.colors },
    animations: { ...themeConfig.animations }
  }
});

const errorsFor = (config: PersonalSiteConfig): string[] => validateConfig(config).errors;

describe('Personal site data', () => {
  it('has valid personal information', () => {
    expect(personalInfo.name).toBe('JESUS GIL');
    expect(personalInfo.title.length).toBeGreaterThan(0);
    expect(personalInfo.profileImage).toMatch(/^https:\/\//);
    expect(personalInfo.profileImageAlt.length).toBeGreaterThan(0);
  });

  it('has the current primary links configured', () => {
    const byName = new Map(socialLinks.map((link) => [link.name, link]));

    expect(byName.get('LINKEDIN')?.url).toBe('https://www.linkedin.com/in/jesusgil-engineer');
    expect(byName.get('PORTFOLIO')?.url).toBe(
      'https://jrgil20.github.io/ProfessionalPortfolio/'
    );
    expect(byName.get('GITHUB')?.url).toBe('https://github.com/Jrgil20');
    expect(byName.get('COLLABORATION')?.url).toBe('mailto:fariasjesusrodolfo@gmail.com');
    expect(byName.get('TELEGRAM')?.url).toBe('https://t.me/Jr_Gil');
  });

  it('only uses icons from the local icon catalogue', () => {
    for (const link of socialLinks) {
      expect(isSocialIcon(link.icon), `unknown icon ${link.icon}`).toBe(true);
      expect(getIcon(link.icon)).toContain('<svg');
      expect(getIcon(link.icon)).toContain('aria-hidden="true"');
    }
    expect(getIcon('does-not-exist')).toBe('');
    expect(Object.keys(socialIcons).length).toBeGreaterThan(0);
  });

  it('every link has the required properties and opens externally', () => {
    socialLinks.forEach((link, index) => {
      expect(link.name, `link ${index + 1} name`).toBeTruthy();
      expect(link.description, `link ${index + 1} description`).toBeTruthy();
      expect(link.url, `link ${index + 1} url`).toBeTruthy();
      expect(link.icon, `link ${index + 1} icon`).toBeTruthy();
      expect(link.external, `link ${index + 1} external`).toBe(true);
    });
  });

  it('derives contact email and sameAs links from socialLinks', () => {
    expect(getContactEmail()).toBe('fariasjesusrodolfo@gmail.com');
    expect(getSameAsLinks()).toEqual([
      'https://www.linkedin.com/in/jesusgil-engineer',
      'https://jrgil20.github.io/ProfessionalPortfolio/',
      'https://github.com/Jrgil20',
      'https://t.me/Jr_Gil'
    ]);
  });

  it('passes the full configuration validation', () => {
    const result = validateConfig();
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(() => assertValidConfig()).not.toThrow();
  });
});

describe('URL and email helpers', () => {
  it('accepts https URLs and valid mailto addresses', () => {
    expect(isValidSocialUrl('https://github.com/Jrgil20')).toBe(true);
    expect(isValidSocialUrl('mailto:fariasjesusrodolfo@gmail.com')).toBe(true);
    expect(isValidEmail('fariasjesusrodolfo@gmail.com')).toBe(true);
  });

  it('rejects unsafe or malformed URLs', () => {
    const invalidUrls = [
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'http://github.com/Jrgil20',
      'mailto:not-an-email',
      'mailto:a@b.com?subject=spam',
      'mailto:a@b.com#fragment',
      'ftp://example.com/file',
      'https://user:pass@example.com',
      'https://',
      ''
    ];

    for (const url of invalidUrls) {
      expect(isValidSocialUrl(url), url).toBe(false);
    }

    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isHttpsUrl('http://example.com')).toBe(false);
    expect(isHttpsUrl('https://example.com')).toBe(true);
  });
});

describe('Configuration validation rejects hardened data errors', () => {
  it('rejects a social link with a javascript: URL', () => {
    const config = validConfig();
    config.socialLinks[0].url = 'javascript:alert(1)';

    const errors = errorsFor(config);
    expect(errors.some((error) => error.includes('URL must be https'))).toBe(true);
  });

  it('rejects an http profile image', () => {
    const config = validConfig();
    config.personalInfo.profileImage = 'http://example.com/avatar.png';

    expect(errorsFor(config)).toContain('personalInfo.profileImage must be a valid https URL');
  });

  it('rejects a malformed mailto address', () => {
    const config = validConfig();
    config.socialLinks[3].url = 'mailto:not-an-email';

    expect(errorsFor(config).some((error) => error.includes('URL must be https'))).toBe(true);
    expect(getContactEmail(config.socialLinks)).toBe('not-an-email');
  });

  it('rejects an unknown icon', () => {
    const config = validConfig();
    config.socialLinks[0].icon = 'unknown-icon' as SocialLink['icon'];

    expect(errorsFor(config).some((error) => error.includes('unknown icon'))).toBe(true);
  });

  it('rejects empty names and descriptions', () => {
    const config = validConfig();
    config.socialLinks[0].name = '   ';
    config.socialLinks[0].description = '';

    const errors = errorsFor(config);
    expect(errors.some((error) => error.includes('name must be a non-empty string'))).toBe(true);
    expect(errors.some((error) => error.includes('description must be a non-empty string'))).toBe(
      true
    );
  });

  it('rejects duplicate names and URLs', () => {
    const config = validConfig();
    config.socialLinks[1].name = config.socialLinks[0].name.toLowerCase();
    config.socialLinks[1].url = config.socialLinks[0].url;

    const errors = errorsFor(config);
    expect(errors.some((error) => error.includes('duplicate name'))).toBe(true);
    expect(errors.some((error) => error.includes('duplicate URL'))).toBe(true);
  });

  it('rejects an empty social links list', () => {
    const config = validConfig();
    config.socialLinks = [];

    expect(errorsFor(config)).toContain('socialLinks must contain at least one link');
  });

  it('rejects invalid site metadata', () => {
    const config = validConfig();
    config.siteConfig.language = 'spanish!';
    config.siteConfig.locale = 'en-US';
    config.siteConfig.twitterHandle = 'not-a-handle';

    const errors = errorsFor(config);
    expect(errors.some((error) => error.includes('siteConfig.language'))).toBe(true);
    expect(errors.some((error) => error.includes('siteConfig.locale'))).toBe(true);
    expect(errors.some((error) => error.includes('siteConfig.twitterHandle'))).toBe(true);
  });

  it('throws from assertValidConfig when data is invalid', () => {
    const config = validConfig();
    config.socialLinks[0].url = 'javascript:alert(1)';

    expect(() => assertValidConfig(config)).toThrow(/Invalid personal site configuration/);
  });
});
