import { DiscordPost, list, LoadingConfig } from './handover';

export interface Post {
  id: string;
  tag: string;
  title: string;
  body: string;
  author?: string;
  avatar?: string;
  date?: string;
}

/** Longest first line or first sentence used as a title; longer, and the channel label is the title instead. */
const MAX_TITLE = 70;

/** Discord markdown to plain text: names for mentions, no emoji ids, no formatting marks. */
export function cleanDiscord(text: string, mentions: Record<string, string>): string {
  return text
    .replace(/```\w*\n?/g, '')
    .replace(/<@!?(\d+)>/g, (_, id: string) => `@${mentions[id] ?? 'someone'}`)
    .replace(/<#\d+>/g, 'Discord')
    .replace(/<@&\d+>|<id:\w+>/g, '')
    .replace(/<a?:\w+:\d+>/g, '')
    .replace(/<t:(\d+)(?::\w)?>/g, (_, s: string) =>
      new Date(Number(s) * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
    )
    .replace(/@(everyone|here)\b/g, '')
    .replace(/\[([^\]]+)\]\(<?https?:\/\/[^)]+>?\)/g, '$1')
    .replace(/<(https?:\/\/[^>]+)>/g, '$1')
    .replace(/^(#{1,3}|-#)\s+/gm, '')
    .replace(/^>{1,3}\s?/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\*\*|__|~~|\|\||`/g, '')
    .replace(/(^|\s)\*(\S[^*\n]*?)\*/g, '$1$2')
    .replace(/[ \t]+/g, ' ')
    .replace(/ +\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function fromDiscord(post: DiscordPost): Post | null {
  const mentions = Array.isArray(post.mentions) ? {} : (post.mentions ?? {});
  const embedTitle = cleanDiscord(post.embedTitle ?? '', mentions);
  const embedBody = cleanDiscord(post.embedDescription ?? '', mentions);
  const content = cleanDiscord(post.content ?? '', mentions);

  let title = embedTitle;
  let body = embedBody || content;

  if (!title) {
    const [first, ...rest] = (content || embedBody).split('\n');

    // A long first line is a paragraph: its first sentence becomes the title when that is short enough.
    const sentence = /^(.+?[.!?])\s+(.*)$/s.exec(first);

    if (first.length <= MAX_TITLE) {
      title = first;
      body = rest.join('\n').trim();
    } else if (sentence && sentence[1].length <= MAX_TITLE) {
      title = sentence[1].replace(/\.$/, '');
      body = [sentence[2], ...rest].join('\n').trim();
    } else {
      title = post.channel;
      body = content || embedBody;
    }
  }

  if (!title && !body) return null;

  return {
    id: post.id,
    tag: post.channel,
    title,
    body,
    author: post.author || undefined,
    avatar: post.avatar,
    date: post.timestamp,
  };
}

export function buildFeed(
  discord: DiscordPost[] | Record<string, never> | undefined,
  config: LoadingConfig,
): Post[] {
  const fromChannels = list(discord)
    .map(fromDiscord)
    .filter((post): post is Post => !!post);

  if (fromChannels.length) return fromChannels;

  return list(config.News?.Posts)
    .filter((post) => !!post?.title)
    .map((post, i) => ({
      id: `news-${i}`,
      tag: post.tag ?? '',
      title: post.title,
      body: post.body ?? '',
      date: post.date,
    }));
}
