import { isSocialIcon, type SocialIconName } from '../components/icons';

export interface PersonalInfo {
  name: string;
  title: string;
  profileImage: string;
  profileImageAlt: string;
}

export interface SocialLink {
  name: string;
  description: string;
  url: string;
  icon: SocialIconName;
  external: boolean;
}

export interface SiteConfig {
  language: string;
  locale: string;
  author: string;
  /** Optional X/Twitter handle in the form @username. */
  twitterHandle?: string;
}

export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
  };
  animations: {
    duration: string;
    easing: string;
  };
}

export interface PersonalSiteConfig {
  personalInfo: PersonalInfo;
  socialLinks: SocialLink[];
  siteConfig: SiteConfig;
  themeConfig: ThemeConfig;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TWITTER_HANDLE_PATTERN = /^@[A-Za-z0-9_]{1,15}$/;
const LANGUAGE_PATTERN = /^[a-z]{2}(?:-[A-Z]{2})?$/;
const LOCALE_PATTERN = /^[a-z]{2}_[A-Z]{2}$/;

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

export const isValidEmail = (email: string): boolean => {
  return EMAIL_PATTERN.test(email.trim());
};

export const isHttpsUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.hostname.length > 0 &&
      url.username.length === 0 &&
      url.password.length === 0
    );
  } catch {
    return false;
  }
};

/**
 * Only HTTPS URLs and valid mailto: addresses without query/fragment are allowed.
 * This prevents javascript:, data:, http: and malformed mailto links from reaching the page.
 */
export const isValidSocialUrl = (value: string): boolean => {
  try {
    const url = new URL(value);

    if (url.protocol === 'https:') {
      return (
        url.hostname.length > 0 &&
        url.username.length === 0 &&
        url.password.length === 0
      );
    }

    if (url.protocol === 'mailto:') {
      const address = decodeURIComponent(url.pathname);
      return (
        isValidEmail(address) &&
        address === address.trim() &&
        url.search.length === 0 &&
        url.hash.length === 0
      );
    }

    return false;
  } catch {
    return false;
  }
};

export const personalInfo: PersonalInfo = {
  name: 'JESUS GIL',
  title: 'Software Engineer · Backend & AI Systems',
  profileImage: 'https://avatars.githubusercontent.com/u/131034722?v=4',
  profileImageAlt: 'Portrait of Jesús Gil'
};

export const siteConfig: SiteConfig = {
  language: 'en',
  locale: 'en_US',
  author: 'Jesús Gil'
};

export const socialLinks: SocialLink[] = [
  {
    name: 'LINKEDIN',
    description: 'About me',
    url: 'https://www.linkedin.com/in/jesusgil-engineer',
    icon: 'linkedin',
    external: true
  },
  {
    name: 'PORTFOLIO',
    description: 'Projects and experience',
    url: 'https://jrgil20.github.io/ProfessionalPortfolio/',
    icon: 'portfolio',
    external: true
  },
  {
    name: 'GITHUB',
    description: 'Code and open source',
    url: 'https://github.com/Jrgil20',
    icon: 'github',
    external: true
  },
  {
    name: 'COLLABORATION',
    description: 'Work with me',
    url: 'mailto:fariasjesusrodolfo@gmail.com',
    icon: 'collaboration',
    external: true
  },
  {
    name: 'TELEGRAM',
    description: 'Quick contact',
    url: 'https://t.me/Jr_Gil',
    icon: 'telegram',
    external: true
  }
];

export const themeConfig: ThemeConfig = {
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#ec4899',
    background: '#0f0f23',
    surface: 'rgba(255, 255, 255, 0.05)',
    text: '#ffffff',
    textSecondary: '#a1a1aa'
  },
  animations: {
    duration: '0.3s',
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
  }
};

const defaultConfig: PersonalSiteConfig = {
  personalInfo,
  socialLinks,
  siteConfig,
  themeConfig
};

export const getContactEmail = (links: SocialLink[] = socialLinks): string | undefined => {
  const mailtoLink = links.find((link) => link.url.startsWith('mailto:'));
  if (!mailtoLink) return undefined;

  try {
    return decodeURIComponent(mailtoLink.url.slice('mailto:'.length));
  } catch {
    return undefined;
  }
};

export const getSameAsLinks = (links: SocialLink[] = socialLinks): string[] => {
  return links.filter((link) => link.url.startsWith('https://')).map((link) => link.url);
};

/**
 * Validates the whole personal site configuration. Accepts an explicit config
 * so invalid cases can be tested without mutating the exported data.
 */
export const validateConfig = (config: PersonalSiteConfig = defaultConfig): ValidationResult => {
  const errors: string[] = [];
  const { personalInfo: info, socialLinks: links, siteConfig: site, themeConfig: theme } = config;

  if (!info || typeof info !== 'object') {
    errors.push('personalInfo is required');
  } else {
    if (!isNonEmptyString(info.name)) errors.push('personalInfo.name must be a non-empty string');
    if (!isNonEmptyString(info.title)) errors.push('personalInfo.title must be a non-empty string');
    if (!isNonEmptyString(info.profileImageAlt)) {
      errors.push('personalInfo.profileImageAlt must be a non-empty string');
    }
    if (!isNonEmptyString(info.profileImage) || !isHttpsUrl(info.profileImage)) {
      errors.push('personalInfo.profileImage must be a valid https URL');
    }
  }

  if (!site || typeof site !== 'object') {
    errors.push('siteConfig is required');
  } else {
    if (!isNonEmptyString(site.language) || !LANGUAGE_PATTERN.test(site.language)) {
      errors.push('siteConfig.language must be a valid language tag (e.g. en or en-US)');
    }
    if (!isNonEmptyString(site.locale) || !LOCALE_PATTERN.test(site.locale)) {
      errors.push('siteConfig.locale must be a valid locale (e.g. en_US)');
    }
    if (!isNonEmptyString(site.author)) errors.push('siteConfig.author must be a non-empty string');
    if (
      site.twitterHandle !== undefined &&
      site.twitterHandle !== '' &&
      !TWITTER_HANDLE_PATTERN.test(site.twitterHandle)
    ) {
      errors.push('siteConfig.twitterHandle must match @username or be omitted');
    }
  }

  if (!theme || typeof theme !== 'object') {
    errors.push('themeConfig is required');
  } else {
    const { colors, animations } = theme;
    if (!colors || typeof colors !== 'object') {
      errors.push('themeConfig.colors is required');
    }
    if (!animations || typeof animations !== 'object') {
      errors.push('themeConfig.animations is required');
    }
  }

  if (!Array.isArray(links) || links.length === 0) {
    errors.push('socialLinks must contain at least one link');
  } else {
    const seenNames = new Set<string>();
    const seenUrls = new Set<string>();

    links.forEach((link, index) => {
      const position = index + 1;

      if (!link || typeof link !== 'object') {
        errors.push(`socialLinks[${index}] must be an object`);
        return;
      }

      if (!isNonEmptyString(link.name)) {
        errors.push(`social link ${position}: name must be a non-empty string`);
      } else {
        const nameKey = link.name.trim().toUpperCase();
        if (seenNames.has(nameKey)) {
          errors.push(`social link ${position}: duplicate name "${link.name}"`);
        }
        seenNames.add(nameKey);
      }

      if (!isNonEmptyString(link.description)) {
        errors.push(`social link ${position}: description must be a non-empty string`);
      }

      if (!isNonEmptyString(link.url) || !isValidSocialUrl(link.url)) {
        errors.push(`social link ${position}: URL must be https or a valid mailto address`);
      } else if (seenUrls.has(link.url)) {
        errors.push(`social link ${position}: duplicate URL "${link.url}"`);
      } else {
        seenUrls.add(link.url);
      }

      if (!isNonEmptyString(link.icon) || !isSocialIcon(link.icon)) {
        errors.push(`social link ${position}: unknown icon "${String(link.icon)}"`);
      }

      if (typeof link.external !== 'boolean') {
        errors.push(`social link ${position}: external must be a boolean`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Throws when the configuration is invalid. Called during the Astro build so
 * a broken or unsafe data edit fails the build instead of being published.
 */
export const assertValidConfig = (config: PersonalSiteConfig = defaultConfig): void => {
  const { isValid, errors } = validateConfig(config);
  if (!isValid) {
    throw new Error(`Invalid personal site configuration:\n- ${errors.join('\n- ')}`);
  }
};
