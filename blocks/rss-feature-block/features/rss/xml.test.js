// eslint-disable-next-line no-unused-vars
import Consumer from 'fusion:consumer'
import { Rss } from './xml'

const articles = {
  content_elements: [
    {
      display_date: '2020-04-07T15:02:08.918Z',
      website_url: '/food/2020/04/07/tips-for-safe-hand-washing',
      promo_items: {
        basic: {
          type: 'image',
          title: 'Hand Washing',
          url: 'https://arc-anglerfish-arc2-prod-demo.s3.amazonaws.com/public/JTWX7EUOLJE4FCHYGN2COQAERY.png',
          caption: 'Hand washing can be fun if you make it a song',
          credits: { by: [{ name: 'Harold Hands' }] },
        },
      },
      credits: {
        by: [
          { name: 'John Smith', _id: 'john-smith' },
          { name: 'Jane Doe', _id: 'jane-doe' },
        ],
      },
      headlines: { basic: 'Tips for Safe Hand washing' },
      description: { basic: 'Tips to keep you wash for 20 seconds' },
      subheadlines: { basic: 'This is from the subheadlines' },
      content_elements: [
        { type: 'text', content: 'try singing the happy birthday song' },
        { type: 'text', content: 'be sure to wash your thumbs' },
      ],
      taxonomy: {
        primary_section: { name: 'coronvirus' },
      },
    },
    {
      _id: 'ABCD',
      version: '0.10.2',
      type: 'story',
      display_date: '2020-04-07T15:02:08.918Z',
    },
  ],
}

it('returns RSS template with default values', () => {
  const rss = Rss({
    requestUri: 'http://localhost.com/arc/outboundfeeds/rss/?outputType=xml',
    arcSite: 'demo',
    globalContent: {
      ...articles,
    },
    customFields: {
      channelTitle: '',
      channelDescription: '',
      channelLanguage: '',
      channelCopyright: '',
      channelTTL: '1',
      channelUpdatePeriod: 'hourly',
      channelUpdateFrequency: '1',
      channelCategory: '',
      channelLogo: '',
      itemTitle: 'headlines.basic',
      itemDescription: 'description.basic',
      pubDate: 'display_date',
      itemCredits: 'credits.by[].name',
      itemCategory: '',
      includePromo: true,
      promoItemsJmespath: 'promo_items.basic',
      resizerKVP: {},
      imageTitle: 'title',
      imageCaption: 'caption',
      imageCredits: 'credits.by[].name',
      includeContent: 0,
    },
  })
  expect(rss).toMatchSnapshot({
    rss: {
      channel: {
        lastBuildDate: expect.stringMatching(
          /\w+, \d+ \w+ \d{4} \d{2}:\d{2}:\d{2} \+0000/,
        ),
      },
    },
  })
})

it('returns RSS template with custom values', () => {
  const rss = Rss({
    requestUri: 'http://localhost.com/arc/outboundfeeds/rss/?outputType=xml',
    arcSite: 'demo',
    globalContent: {
      ...articles,
    },
    customFields: {
      channelTitle: 'The Daily Prophet',
      channelDescription: "All the news that's fit to print",
      channelCopyright: '2020 The Washington Post LLC',
      channelLanguage: 'es',
      channelTTL: '60',
      channelUpdatePeriod: 'weekly',
      channelUpdateFrequency: '1',
      channelCategory: 'news',
      channelLogo:
        'https://arc-anglerfish-arc2-prod-demo.s3.amazonaws.com/public/JTWX7EUOLJE4FCHYGN2COQAERY.png',
      itemTitle: 'headlines.seo || headlines.basic',
      itemDescription: 'subheadlines.basic || description.basic',
      pubDate: 'display_date',
      itemCredits: 'credits.by[]._id',
      itemCategory: 'taxonomy.primary_section.name',
      includePromo: true,
      promoItemsJmespath: 'promo_items.basic',
      resizerKVP: { width: 640, height: 480 },
      imageTitle: 'headlines.basic || title',
      imageCaption: 'subheadlines.basic || caption',
      imageCredits: 'credits.by[].name',
      includeContent: 'all',
    },
  })
  expect(rss).toMatchSnapshot({
    rss: {
      channel: {
        lastBuildDate: expect.stringMatching(
          /\w+, \d+ \w+ \d{4} \d{2}:\d{2}:\d{2} \+0000/,
        ),
      },
    },
  })
})

it('returns RSS template with empty values', () => {
  const rss = Rss({
    requestUri: 'http://localhost.com/arc/outboundfeeds/rss/?outputType=xml',
    arcSite: 'demo',
    globalContent: {
      ...articles,
    },
    customFields: {
      channelTitle: '',
      channelDescription: '',
      channelLanguage: 'exclude',
      channelCopyright: '',
      channelTTL: '',
      channelUpdatePeriod: '',
      channelUpdateFrequency: '',
      channelCategory: '',
      channelLogo: '',
      itemTitle: '',
      itemDescription: '',
      pubDate: 'display_date',
      itemCredits: '',
      itemCategory: '',
      includePromo: true,
      promoItemsJmespath: '',
      resizerKVP: {},
      imageTitle: '',
      imageCaption: '',
      imageCredits: '',
      includeContent: '',
    },
  })
  expect(rss).toMatchSnapshot({
    rss: {
      channel: {
        lastBuildDate: expect.stringMatching(
          /\w+, \d+ \w+ \d{4} \d{2}:\d{2}:\d{2} \+0000/,
        ),
      },
    },
  })
})

it('escapes & in content:encoded image URLs and text', () => {
  // Load Rss with the real resizer (utils/content-elements/__mocks__ replaces
  // it by default), a resizer v2 environment, and an absolute resizer URL, so
  // body images get ?auth=...&smart=true&width=... src values. The other
  // tests in this file keep the default mocks.
  let IsolatedRss
  jest.isolateModules(() => {
    jest.doMock('@wpmedia/feeds-resizer', () =>
      jest.requireActual('@wpmedia/feeds-resizer'),
    )
    jest.doMock('fusion:environment', () => ({
      resizerKey: '12345',
      RESIZER_TOKEN_VERSION: 2,
    }))
    jest.doMock('fusion:properties', () =>
      jest.fn().mockReturnValue({
        resizerURL: 'https://www.example.com/resizer/v2',
        feedDomainURL: 'https://www.example.com',
      }),
    )
    IsolatedRss = require('./xml').Rss
  })

  const rss = IsolatedRss({
    requestUri: 'https://www.example.com/arc/outboundfeeds/rss/',
    arcSite: 'demo',
    globalContent: {
      content_elements: [
        {
          display_date: '2026-12-16T15:02:08.918Z',
          website_url: '/ciudad/2026/12/16/metro-cdmx/',
          headlines: { basic: 'Metro CDMX' },
          content_elements: [
            { type: 'text', content: 'Barnes & Noble and AT&amp;T' },
            {
              type: 'image',
              _id: 'MFRTNPUNGBFXBNAHTKPFT5ODOI',
              auth: { 2: 'abc123' },
              url: 'https://cloudfront-us-east-1.images.arcpublishing.com/demo/MFRTNPUNGBFXBNAHTKPFT5ODOI.jpg',
              width: 1200,
              height: 680,
            },
          ],
        },
      ],
    },
    customFields: {
      itemTitle: 'headlines.basic',
      pubDate: 'display_date',
      includePromo: false,
      resizerKVP: {},
      includeContent: 'all',
    },
  })

  const body = rss.rss.channel.item[0]['content:encoded'].$
  expect(body).toBe(
    '<p>Barnes &amp; Noble and AT&amp;T</p>' +
      '<img src="https://www.example.com/resizer/v2/MFRTNPUNGBFXBNAHTKPFT5ODOI.jpg?auth=abc123&amp;smart=true&amp;width=1200&amp;height=680" alt="" height="680" width="1200"/>',
  )
})
