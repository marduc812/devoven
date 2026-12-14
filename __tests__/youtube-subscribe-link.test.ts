import { createSubscribeLink } from '../app/tools/youtube-subscribe-link-generator/subscribeLink';

describe('YouTube subscribe links', () => {
  it.each([
    'YouTubeCreators',
    ' @YouTubeCreators ',
    'https://m.youtube.com/@YouTubeCreators/videos?si=example#top',
    'youtube.com/@YouTubeCreators?sub_confirmation=0',
  ])('builds a clean subscribe link from %s', input => {
    expect(createSubscribeLink(input)).toBe('https://www.youtube.com/@YouTubeCreators?sub_confirmation=1');
  });

  it('encodes international handles once', () => {
    const handle = encodeURIComponent('日本語');
    const expected = `https://www.youtube.com/@${handle}?sub_confirmation=1`;
    expect(createSubscribeLink('@日本語')).toBe(expected);
    expect(createSubscribeLink(`youtube.com/@${handle}`)).toBe(expected);
  });

  it.each([
    'channel/UCUZHFZ9jIKrLroW8LcyJEQQ',
    'c/YouTubeCreators',
    'user/YouTube',
  ])('accepts a channel path with a tab suffix (%s)', channel => {
    expect(createSubscribeLink(`youtube.com/${channel}/featured`))
      .toBe(`https://www.youtube.com/${channel}?sub_confirmation=1`);
  });

  it.each([
    '',
    '@...',
    'https://youtube.com/@---',
    'https://youtube.com/@%22',
    'https://youtube.com/watch?v=example',
    'https://youtube.com.example.org/@YouTubeCreators',
  ])('rejects invalid input %s', input => {
    expect(createSubscribeLink(input)).toBeNull();
  });
});
