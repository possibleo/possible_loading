import {
  lucideBookOpen,
  lucideCalendarDays,
  lucideHash,
  lucideMegaphone,
  lucideScrollText,
  lucideGlobe,
  lucidePause,
  lucidePlay,
  lucideShoppingBag,
  lucideChevronUp,
  lucideExternalLink,
  lucideX,
  lucideVolume2,
  lucideVolumeX,
} from '@ng-icons/lucide';
import {
  simpleDiscord,
  simpleInstagram,
  simpleTiktok,
  simpleX,
  simpleYoutube,
} from '@ng-icons/simple-icons';
import { LinkIcon } from './handover';

export const ICONS = {
  lucideBookOpen,
  lucideCalendarDays,
  lucideHash,
  lucideMegaphone,
  lucideScrollText,
  lucideGlobe,
  lucidePause,
  lucidePlay,
  lucideShoppingBag,
  lucideChevronUp,
  lucideExternalLink,
  lucideX,
  lucideVolume2,
  lucideVolumeX,
  simpleDiscord,
  simpleInstagram,
  simpleTiktok,
  simpleX,
  simpleYoutube,
};

export const LINK_ICONS: Record<LinkIcon, keyof typeof ICONS> = {
  discord: 'simpleDiscord',
  website: 'lucideGlobe',
  store: 'lucideShoppingBag',
  rules: 'lucideBookOpen',
  tiktok: 'simpleTiktok',
  youtube: 'simpleYoutube',
  x: 'simpleX',
  instagram: 'simpleInstagram',
};
