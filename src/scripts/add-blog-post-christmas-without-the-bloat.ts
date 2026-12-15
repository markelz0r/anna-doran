/**
 * Publishes the "Christmas without the bloat" blog article, or updates it if it already exists.
 * The text is the main part of the December 2026 newsletter, without the cookie recipe.
 *
 * Local:      npx cross-env PAYLOAD_CONFIG_PATH=payload.config.ts npx tsx src/scripts/add-blog-post-christmas-without-the-bloat.ts
 * Production: ssh … "cd /root/anna-doran && docker compose -f docker-compose.prod.yml exec -T app \
 *               npx cross-env PAYLOAD_CONFIG_PATH=payload.config.ts tsx src/scripts/add-blog-post-christmas-without-the-bloat.ts"
 */
import 'dotenv/config'
import { randomBytes } from 'crypto'
import path from 'path'
import { getPayload } from 'payload'
import config from '@payload-config'

type LexicalNode = Record<string, unknown>

const base = { direction: 'ltr', format: '', indent: 0, version: 1 }

const text = (value: string, bold = false): LexicalNode => ({
  type: 'text', text: value, format: bold ? 1 : 0, detail: 0, mode: 'normal', style: '', version: 1,
})

const link = (label: string, url: string): LexicalNode => ({
  type: 'link', ...base, version: 3,
  fields: { linkType: 'custom', url, newTab: url.startsWith('http') },
  children: [text(label)],
})

// Inline markup used in the article text below: **bold** and [label](url).
function inline(source: string): LexicalNode[] {
  const nodes: LexicalNode[] = []
  let last = 0
  for (const match of source.matchAll(/\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(text(source.slice(last, index)))
    nodes.push(match[1] ? text(match[1], true) : link(match[2], match[3]))
    last = index + match[0].length
  }
  if (last < source.length) nodes.push(text(source.slice(last)))
  return nodes
}

const p = (source: string): LexicalNode => ({ type: 'paragraph', ...base, textFormat: 0, children: inline(source) })
const h2 = (source: string): LexicalNode => ({ type: 'heading', tag: 'h2', ...base, children: inline(source) })

function list(kind: 'bullet' | 'number', items: string[]): LexicalNode {
  return {
    type: 'list', ...base, listType: kind, tag: kind === 'number' ? 'ol' : 'ul', start: 1,
    children: items.map((item, index) => ({ type: 'listitem', ...base, value: index + 1, children: inline(item) })),
  }
}

// Green "Tip" box.
const tip = (tipTitle: string, children: LexicalNode[]): LexicalNode => ({
  type: 'block', format: '', version: 2,
  fields: {
    id: randomBytes(12).toString('hex'), blockName: '', blockType: 'tip',
    title: tipTitle, content: { root: { type: 'root', ...base, children } },
  },
})

// A picture from the media library: small beside the text (right or left), or full width.
const picture = (imageId: string, position: 'right' | 'left' | 'wide'): LexicalNode => ({
  type: 'block', format: '', version: 2,
  fields: { id: randomBytes(12).toString('hex'), blockName: '', blockType: 'illustration', image: imageId, position },
})

const title = 'Christmas without the bloat: 6 simple tips from a dietitian'
const slug = 'christmas-without-the-bloat'
const excerpt =
  "Can you enjoy Christmas dinner without feeling bloated? Yes! A dietitian shares six small habits for the festive season, from breakfast on the day to easy low FODMAP swaps for the roast, and why one big meal won't undo anything."

const herringUrl =
  'https://m.7days.ru/lifestyle/food/seledka-pod-shuboy-poshagovyy-retsept-traditsionnoy-novogodney-zakuski.htm'

// Christmas illustrations drawn by src/scripts/illustrations/make-christmas-illustrations.mjs.
const pictures = {
  garland: ['christmas-garland-divider.png', 'Christmas garland with fairy lights and baubles'],
  tree: ['christmas-new-year-tree.png', 'Illustration of a decorated Christmas tree with presents'],
  breakfast: ['christmas-breakfast.png', 'Illustration of a bagel with smoked salmon and cream cheese, and two clementines'],
  snail: ['christmas-snail.png', 'Illustration of a snail wearing a Santa hat'],
  champagne: ['christmas-champagne.png', 'Illustration of two glasses of champagne clinking'],
  pudding: ['christmas-pudding-sprouts.png', 'Illustration of a Christmas pudding and a few Brussels sprouts'],
  walk: ['christmas-winter-walk.png', 'Illustration of a person in a hat and scarf going for a walk in the snow'],
  kiwis: ['christmas-kiwis-water.png', 'Illustration of two kiwi halves and a glass of water with a slice of orange'],
} as const
type PictureName = keyof typeof pictures

const articleBody = (img: Record<PictureName, string>): LexicalNode[] => [
  p("Christmas without the bloat: is it possible? Yes! Big festive meals, rich food, fizzy drinks and a change in routine can easily leave you feeling full, tight and uncomfortable, especially if you have IBS. But a few small habits make a big difference, so you can enjoy the day."),

  picture(img.garland, 'wide'),

  h2('A little confession first'),
  picture(img.tree, 'right'),
  p("Christmas on the 25th isn't something I grew up with. In Russia, Christmas falls on 7 January and is mostly a religious day. Our big celebration is New Year's Eve."),
  p(`The New Year table is full of rich "salads" like Olivier (you might know it as Russian salad) and herring under a fur coat (layers of herring, beetroot, potato and mayonnaise), plus kholodets, a savoury meat jelly. Despite the name, there's hardly a lettuce leaf in sight! They're rich and quite heavy, so I'm not keen on eating much of them myself. If you're curious, [here's what herring under a fur coat looks like](${herringUrl}) (the recipe is in Russian, but the photos say it all!). Here, though, I'm focusing on the traditional roast dinner.`),

  h2("1. Don't save yourself for the big meal"),
  picture(img.breakfast, 'left'),
  p('Skipping breakfast to "make room" usually means you arrive starving, eat fast and eat more than you planned. Have a normal breakfast with some protein and fibre, like eggs on toast or porridge. My favourite is a bagel with smoked salmon and cream cheese.'),
  p("And enjoy the clementines and oranges that are everywhere at this time of year: they count towards your 5 a day, and they're low FODMAP in a normal portion."),

  h2('2. Slow down'),
  picture(img.snail, 'right'),
  p("Take your time and enjoy it all: the starters, the roast that took hours to cook, the dessert. With so much food, eating slowly helps you notice when you're full, and eating fast means swallowing more air, which adds to the bloating."),
  p('Put your fork down between bites, chat, and pause before going back for seconds. Want to try everything? Save some for the evening or the days after. Leftovers of your favourite things on Boxing Day are a joy!'),

  h2('3. Go easy on the bubbles'),
  picture(img.champagne, 'left'),
  p('Prosecco, fizzy mixers and cola all add gas to your gut, and alcohol can irritate it too. Alternate each drink with a glass of water (a slice of lemon or orange makes it more festive), and have a small still drink with the meal.'),

  h2('4. Have smaller portions of the usual suspects'),
  picture(img.pudding, 'right'),
  p('Sprouts, onions, garlic, stuffing, and the dried fruit in Christmas pudding and mince pies are high in fermentable carbohydrates called **FODMAPs**, a common trigger if you have IBS. Rich food like pigs in blankets, creamy sauces and the cheese board also stays in your stomach longer.'),
  p("You don't have to avoid any of it: just take a few sprouts rather than a mountain."),
  tip('Two easy swaps for Christmas dinner', [
    list('bullet', [
      "**Garlic-infused oil instead of garlic.** The FODMAPs in garlic don't pass into oil, so a shop-bought garlic-infused oil gives you the flavour without the trigger. Just check there are no pieces of garlic in the bottle. For an onion flavour, use chives or the green tops of spring onions.",
      '**Fill up on low FODMAP vegetables**, like roast potatoes, carrots, parsnips, swede, green beans and kale.',
    ]),
  ]),

  h2('5. Go for a walk after your roast dinner'),
  picture(img.walk, 'left'),
  p('A gentle 10 to 15 minute walk helps move gas along and eases that heavy feeling. The family walk after Christmas lunch is a tradition for good reason!'),

  h2("6. One day off doesn't mean your routine is over"),
  picture(img.kiwis, 'right'),
  p('Keep some routine through the holidays. Late nights, fewer vegetables, less water and more time on the sofa often lead to constipation, which makes bloating worse. Drink enough, have some fruit and vegetables every day, and if kiwis or linseeds work for you, keep them going.'),

  picture(img.garland, 'wide'),

  h2('If you have IBS'),
  p("If you know your triggers, plan ahead. It's absolutely fine to talk to your family about it and explain that you want to enjoy the day too, not spend half of it on the toilet (ha!)."),
  p("If you often feel bloated after meals, not just at Christmas, my article on [bloating after eating](/en/blog/bloating-after-eating) explains the common causes and what's worth trying first."),

  h2("One big meal won't undo anything"),
  p('And most importantly: enjoy it without guilt. **One big meal won\'t undo anything**, and there\'s no need for a "detox" in January.'),

  h2('When to see your GP'),
  p("Feeling full after a big festive meal is common and usually passes. Speak to your GP if bloating keeps coming back or doesn't go away, or if you have symptoms you're worried about, such as unexplained weight loss, blood in your poo, or severe or ongoing pain."),
  p('If your GP has ruled out other causes and bloating is still affecting your everyday life, a dietitian can help. Take my [free bloating quiz](/en/quiz), or [book a free call](/en#contacts) to talk it through.'),
  p('Wishing you a very merry Christmas and a happy New Year!'),

  h2('Sources'),
  list('bullet', [
    '[NHS: Bloating](https://www.nhs.uk/symptoms/bloating/)',
    '[British Dietetic Association: Irritable bowel syndrome and diet](https://www.bda.uk.com/resource/irritable-bowel-syndrome-diet.html)',
    '[Monash University FODMAP: All about onion, garlic and infused oils on the low FODMAP diet](https://www.monashfodmap.com/blog/all-about-onion-garlic-and-infused-oils-on-the-low-fodmap-diet/)',
    '[Villoria et al. Physical activity and intestinal gas clearance in patients with bloating (2006)](https://pubmed.ncbi.nlm.nih.gov/17029608/)',
    '[British Dietetic Association: Guidelines for the dietary management of chronic constipation in adults (2025)](https://onlinelibrary.wiley.com/doi/10.1111/jhn.70133)',
    '[British Society of Gastroenterology: Guidelines on the management of irritable bowel syndrome (Gut, 2021)](https://gut.bmj.com/content/70/7/1214)',
  ]),
]

// Picture shown at the top of the article and on its blog card: Anna's broccoli photo in a
// Christmas frame, made at 16:9 so the blog banner shows all of it without cropping.
// Made with src/scripts/illustrations/make-christmas-banner.mjs from Anna's photo A4_00608_mini.jpg.
const heroImageFile = path.resolve(process.cwd(), 'src/scripts/assets/christmas-without-the-bloat-anna-doran.jpg')
const heroImageData = {
  alt: 'Anna Doran, dietitian, smiling with a piece of broccoli in her mouth, framed by a Christmas garland, baubles and holly',
  focalX: 50,
  focalY: 50,
}

async function run() {
  const payload = await getPayload({ config })

  // Adds a picture to the media library, or updates its details if it's already there.
  async function upsertImage(file: string, data: { alt: string; focalX?: number; focalY?: number }) {
    const filename = path.basename(file)
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
    const doc = existing.docs[0]
      ? await payload.update({ collection: 'media', id: existing.docs[0].id, data })
      : await payload.create({ collection: 'media', data, filePath: file })
    console.log(`${existing.docs[0] ? 'Updated' : 'Uploaded'} picture: ${filename} (${doc.id})`)
    return String(doc.id)
  }

  const heroImageId = await upsertImage(heroImageFile, heroImageData)
  const img = {} as Record<PictureName, string>
  for (const [name, [file, alt]] of Object.entries(pictures) as [PictureName, readonly [string, string]][]) {
    img[name] = await upsertImage(path.resolve(process.cwd(), 'src/scripts/assets/christmas', file), { alt })
  }

  const data = {
    title,
    slug,
    excerpt,
    heroImage: heroImageId,
    // The tips are numbered in their headings, so the "In this article" list would repeat the numbers.
    showContents: false,
    content: { root: { type: 'root', ...base, children: articleBody(img) } },
    _status: 'published' as const,
  }

  const existing = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1, draft: true })
  const doc = existing.docs[0]
    ? await payload.update({ collection: 'posts', id: existing.docs[0].id, data, draft: false })
    : await payload.create({ collection: 'posts', data, draft: false })

  console.log(`${existing.docs[0] ? 'Updated' : 'Created'} blog post: ${(doc as { slug?: string }).slug} (${doc.id})`)
  process.exit(0)
}

run().catch((err) => {
  console.error('Blog post failed:', err)
  process.exit(1)
})
