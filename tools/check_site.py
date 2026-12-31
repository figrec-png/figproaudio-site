"""Run with Python 3.10+ and beautifulsoup4. Use --write to refresh derived files.

Edit releases.json from verified shipping builds, then update the public copy.
The generator never changes the declared prices, versions or offer windows.
"""
import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from urllib.parse import parse_qs, unquote, urljoin, urlsplit
from xml.etree import ElementTree

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://figproaudio.com/'
STORE = 'https://aldana-consulting-llc.moonbase.sh/'
RELEASES = json.loads((ROOT / 'tools/releases.json').read_text())
ASSETS = ['style.css', 'first-listen.css', 'store.js', 'chat.js', 'chain.js', 'nav.js',
          'lessons.css', 'lesson-video.js', 'audio-demos.js', 'preset-copy.js', 'figstrip-listen.js',
          'chat.css', 'figstrip-listen.css', 'meridian-demos.css', 'meridian-arps.js', 'play-my-real-amps/amps.css']
PROFILES = {'https://www.kvraudio.com/developer/fig-pro-audio',
            'https://www.kvraudio.com/marketplace/fig-pro-audio',
            'https://www.youtube.com/@FigProAudio'}
errors = []


def check(condition, where, problem):
    if not condition:
        errors.append(f'{where}: {problem}')


def checkout_url(slug):
    return SITE + 'buy/figonseteq/' if slug == 'figonseteq' else STORE + 'buy/' + slug


def check_public_copy(where, text):
    check(not re.search(r'\bJUCE\s+(?:(?:framework|to|version)\s+)*v?\d+\b', unescape(text), re.I),
          where, 'omit JUCE versions from public release notes')
    check(not re.search(r'fig[\s_-]*split[\s_-]*eq', unescape(text), re.I),
          where, 'obsolete EQ brand in public copy or metadata')
    check(not re.search(r'\blicences?\b', text, re.I), where,
          'use US spelling for license in public copy and metadata')
    # Legacy storage paths still have the former name. DAW listings use the new one.
    check(not re.search(r'under (?:<strong>)?Fig Audio\b|Fig Audio →', text), where,
          'old maker in plugin instructions')
    # Check the source too, so a byline in JSON-LD or alt text cannot slip through.
    # Credits name the brand, never a person.
    check(not re.search(r'\bAl\b', unescape(text)), where, 'credit Fig Pro Audio, not a person')
    # FigAMP has a manufacturer-suggested price. Only the amount charged belongs in the offer.
    if re.search(r'\bMSRP\b', text, re.I):
        allow = {'chat.js', 'llms.txt', SITE, SITE + 'why.html', SITE + 'faq.html',
                 SITE + 'figguteq.html', SITE + 'figverb.html'}
        check(where in allow and (where == 'chat.js' or not re.search(r'\bMSRP\b(?! \$99\b)', text)),
              where, 'unexpected MSRP reference')
    check(not re.search(r'ListPrice|<(?:s|del|strike)[ >]|\bon sale\b|\bintroductory price\b|\blaunch pric|\bthen \$\d', text, re.I),
          where, 'show only the current price')
    # Other companies own the gear names on the site, and the NAM project hasn't approved FigAMP.
    check('Fig Pro Audio originals' not in text, where, 'claims every product name as our own')
    check(not re.search(r'\bofficial\b.{0,60}(?:\.nam\b|\bNAM\b|Neural Amp|\bA[12]\b)', text, re.I), where,
          'calls NAM captures official')


def path_for(url):
    path = unquote(urlsplit(url).path).lstrip('/')
    return ROOT / (path + 'index.html' if not path or path.endswith('/') else path)


def clean(text):
    return ' '.join(text.split())


def visible(element):
    return clean(element.get_text(' ', strip=True))


def nodes(doc):
    for script in doc.select('script[type="application/ld+json"]'):
        data = json.loads(script.string)
        yield from data.get('@graph', [data])


def sync_faq(raw):
    doc = BeautifulSoup(raw, 'html.parser')
    script = next(s for s in doc.select('script[type="application/ld+json"]') if 'FAQPage' in s.string)
    data = json.loads(script.string)
    faq = next(n for n in data['@graph'] if n['@type'] == 'FAQPage')
    entries = []
    for question in doc.select('main h3'):
        answer = question.find_next_sibling()
        if answer.name != 'p':
            raise ValueError(f'Expected a paragraph after {question.text}')
        entries.append({'@type': 'Question', 'name': clean(question.text),
                        'acceptedAnswer': {'@type': 'Answer', 'text': clean(answer.text)}})
    faq['mainEntity'] = entries
    return raw.replace(script.string, '\n' + json.dumps(data, ensure_ascii=False, indent=1) + '\n')


def reader_text(url, doc):
    """Extract main content, including closed disclosures and chapter headings."""
    main = BeautifulSoup(str(doc.main), 'html.parser')
    for clip in main.select('.take-list .listen[data-src]'):
        clip.replace_with(f"\n- [{clip['aria-label']}]({urljoin(url, clip['data-src'])})\n")
    for el in main.select('script, style, noscript, template, [hidden], [aria-hidden=true], svg, input, button, iframe, .first-fallback, .first-links, .lesson-links, a.send-link'):
        el.decompose()
    for row in main.select('tr'):
        row.replace_with('\n' + ' | '.join(visible(c) for c in row.select('th,td')) + '\n')
    for el in main.select('br'):
        el.replace_with(' ')
    for anchor in main.select('a[href]'):
        href = urljoin(url, anchor['href'])
        if anchor.get('data-src') or not visible(anchor):
            anchor.decompose()
        elif 'chapter-time' in anchor.get('class', []) or anchor.has_attr('download'):
            anchor.replace_with(f'[{visible(anchor)}]({href})')
    for el in main.select('p, h1, h2, h3, h4, h5, h6, li, summary, div, article, section, details, figure, figcaption'):
        prefix = {'li': '- ', 'summary': '#### '}.get(el.name, '')
        if re.fullmatch('h[1-6]', el.name):
            prefix = '#' * min(6, int(el.name[1]) + 1) + ' '
        el.insert_before('\n' + prefix)
        el.insert_after('\n')
    lines = (clean(line) for line in main.get_text().splitlines())
    return '\n\n'.join(line for line in lines if line.strip('-#· '))


def refresh(file, original, updated, write):
    if original != updated:
        if write:
            file.write_text(updated)
        else:
            check(False, file.relative_to(ROOT), 'generated content stale, run with --write')


def load_pages(write):
    assets = {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest()[:10] for name in ASSETS}
    sitemap = ElementTree.parse(ROOT / 'sitemap.xml')
    docs = {}
    for loc in sitemap.findall('.//{*}loc'):
        url = loc.text
        check(url not in docs and url.startswith(SITE), url, 'duplicate or off-site sitemap entry')
        file = path_for(url)
        original = raw = file.read_text()
        for name, digest in assets.items():
            raw = re.sub(r'((?:href|src)="/?' + re.escape(name) + r')(?:\?v=\w+)?"',
                         r'\1?v=' + digest + '"', raw)
        if url == SITE + 'faq.html':
            raw = sync_faq(raw)
        refresh(file, original, raw, write)
        docs[url] = BeautifulSoup(raw if write else original, 'html.parser')
    return docs


def check_links(docs):
    seen = set()
    for url, doc in docs.items():
        ids = [e['id'] for e in doc.select('[id]')]
        check(len(set(ids)) == len(ids), url, 'duplicate id')
        for tag in doc.select('img[srcset],source[srcset]'):
            for candidate in tag['srcset'].split(','):
                image = candidate.strip().split()[0]
                check(path_for(urljoin(url, image)).is_file(), url, 'missing responsive image ' + image)
        for tag in doc.select('a[href],link[href],[src],[data-src],meta[property="og:image"]'):
            raw = next(tag[k] for k in ('data-src', 'src', 'href', 'content') if tag.has_attr(k))
            target = urljoin(url, raw)
            parsed = urlsplit(target)
            if target.startswith(SITE):
                check(path_for(target).is_file(), url, 'missing ' + raw)
                page = target.split('#')[0].split('?')[0]
                if parsed.fragment and page in docs:
                    check(docs[page].find(id=unquote(parsed.fragment)), url, 'broken anchor ' + raw)
            if not target.startswith(STORE) and target.split('?')[0] != checkout_url('figonseteq'):
                continue
            slug = parsed.path.rstrip('/').split('/')[-1]
            check(slug in RELEASES, url, 'unknown store product ' + raw)
            if parsed.path.startswith('/download/') and slug in RELEASES:
                for version in re.findall(r'\b\d+\.\d+\.\d+\b', visible(tag)):
                    check(version == RELEASES[slug]['version'], url, 'outdated download label for ' + slug)
            if parsed.path.startswith('/buy/') and RELEASES.get(slug, {}).get('priceUSD'):
                params = parse_qs(parsed.query, keep_blank_values=True)
                valid = set(params) == {'utm_' + k for k in ('source', 'medium', 'campaign', 'content')}
                valid &= all(len(v) == 1 and re.fullmatch('[a-z0-9_]+', v[0]) for v in params.values())
                check(valid, url, 'checkout tags ' + raw)
                key = (slug, params.get('utm_content', [''])[0])
                check(key not in seen, url, 'duplicate placement ' + str(key))
                seen.add(key)
    return len(seen)


def check_metadata(url, doc):
    check(doc.find('link', rel='canonical')['href'] == url, url, 'canonical')
    for field in ['title', 'description', 'image', 'url', 'type']:
        values = doc.find_all(property='og:' + field)
        check(len(values) == 1 and values[0].get('content'), url, 'share preview ' + field)
    check(doc.find(property='og:url')['content'] == url, url, 'share URL')
    # The privacy page says nothing loads from another site until someone presses play.
    for tag in doc.select('[src], link[rel~=stylesheet], link[rel~=preconnect], link[rel~=preload]'):
        source = tag.get('src') or tag.get('href', '')
        check(urljoin(url, source).startswith((SITE, 'data:')), url, 'loads from another site ' + source)
    schema = list(nodes(doc))
    org = [d for d in schema if d['@type'] == 'Organization']
    # Search data carries the full brand name, the same one the pages use, and no address.
    check(len(org) == 1 and org[0]['@id'] == SITE + '#org' and set(org[0]['sameAs']) == PROFILES
          and 'Fig Audio' not in org[0].get('alternateName', []) and 'address' not in org[0], url, 'organization identity')
    if url.startswith(SITE + 'guides/') and url != SITE + 'guides/':
        article = next((n for n in schema if n['@type'] == 'TechArticle'), {})
        check(article.get('url') == url and article.get('author') and
              article.get('image') == doc.find(property='og:image')['content'] and
              article.get('datePublished', 'x') <= article.get('dateModified', ''), url, 'article')
        crumbs = next((n for n in schema if n['@type'] == 'BreadcrumbList'), {})
        check([part.get('item') for part in crumbs.get('itemListElement', [])] ==
              [SITE, SITE + 'guides/', url], url, 'breadcrumb')
    for lesson in doc.select('[data-lesson-video]'):
        video = next(n for n in schema if n['@type'] == 'VideoObject')
        chapters = lesson.select('.chapter-time')
        check([a['href'] for a in chapters] == [clip['url'] for clip in video['hasPart']],
              url, 'chapter URLs')
        check({a['href'] for a in lesson.select('.lesson-links a')} <= {a['href'] for a in chapters},
              url, 'chapter shortcut differs from transcript')
        subtitles = path_for(urljoin(url, lesson.select_one('a[download]')['href'])).read_text()
        spoken = ' '.join(line for line in subtitles.splitlines() if '-->' not in line and not line.isdigit())
        transcript = ' '.join(p.text for p in lesson.select('.lesson-notes p'))
        check(clean(spoken) in clean(transcript), url, 'transcript differs from captions')


# Reference files checked against the plugin renders. Recheck the audio before
# replacing a digest, even if the new file has the same format and filename.
DEMO_FILES = {
    '/audio/figecho-2.1.2/night-tide-amp.mp3': '7b6967b3ebb031ebcc6fdd36447f5422a6f1f4c1bc46a406b0ea7d85a0fdfbe6',
    '/audio/figecho-2.1.2/night-tide-memphis.mp3': '0786e2c08202b135087724cbc520db65beeaaf72d561f8deacf1d5a91fd889b9',
    '/audio/figecho-2.1.2/night-tide-velvet.mp3': 'efa161367ea12f257cf3b58ec807e75075d3721ceef8ea753b08fb323f5069c7',
    '/audio/figecho-2.1.2/night-tide-ping-pong.mp3': 'ba0b777254fcf26d8840947a170c954fd39ee1d42f694888a1f3e079f4ccfb5f',
    '/audio/figecho-2.1.2/clean-amp.mp3': '06c2df0098547582fc04daef0954afb775a1757609ab552801c0105e85af306b',
    '/audio/figecho-2.1.2/clean-memphis.mp3': '7eb6205784e0f70fde7708fc9c91f963c002b13ba3b694cea888fec780e7592d',
    '/audio/figecho-2.1.2/clean-velvet.mp3': '2e311fe21d8f8f2ffff2991ccd4d75134daab4dfb9904400c7493d3c9ca437ee',
    '/audio/figecho-2.1.2/clean-ping-pong.mp3': 'ee577225b3360301c5b96cc862a763b7d2586010d25e9923d51528684201dae7',
    '/audio/figecho-2.1.2/amp.mp3': 'd3ff31bb16c9613ff26091e0e2694cfc0ede5b49fcf3da04c8f0beebd09cd87a',
    '/audio/figecho-2.1.2/memphis.mp3': '99ab07a82f2025e3a73887508b1e9080106111db04033c8e1b652569e45049af',
    '/audio/figecho-2.1.2/velvet.mp3': 'f65da7b3b497b8ad0728901dd1ce569cdb143cc4ac6157088e9cda44f5e8d1b2',
    '/audio/figecho-2.1.2/ping-pong.mp3': 'a1411abeb0f3920fa005739f2fdb1ad6e21168aeda7e07460ec4f41224e1fa55',
    '/audio/figamp/chain/di.mp3': '0f6b0b3635d5711643f655871c064944fd8bcda7fe10944118452f7e18f3a5f6',
    '/audio/figamp/chain/0000.mp3': '3900d4ae00a7d5438d1e6a86cd963a2c4713bf18c5677c3b190d7b4992bc332b',
    '/audio/figamp/chain/1000.mp3': '28285744a4afa9d5365d03de8862c4ca94c0a55666776cb5460f06e8aff87eed',
    '/downloads/lessons/Short-Stops.figamp': '835d5cd01ae5aecdc24260cf01924fd3113eb6a0cc7edcfc06bebc581c426d14',
    '/downloads/lessons/Short-Stops-DI.wav': '9ad736d187974f5501fcc87f75398987d6667ccf5c55176b7ba9c75595be7027',
    '/downloads/lessons/Tape-Into-Glue-80BPM.wav': '255ab7a3a41ad17e67a0f23129fcd8c9a3c77571ac21377b2c4bdf56e6de010e',
    '/downloads/lessons/Horizon-Chords.mid': '1ff76ec197e419ff1ddd4bd9d52a22ac6b8cc63264a0c4a48c8e7d186c690584',
    '/audio/lessons/short-stops-amp.mp3': 'bcf8246a00e1129aa7a242fed99907758b47354d008a4e75b9f0331e31e07374',
    '/audio/lessons/short-stops-room.mp3': 'bb944e29b2d3c71aecacca1965bc55e1296f367b4b627abc753eb0f21ba6f30c',
    '/audio/figmeridian/keyboards/stage-73.mp3': '94de21df69543b21ca7fbb515d26af18239cde846760828b029aadb4ef032a42',
    '/audio/figmeridian/keyboards/amber-brass.mp3': '4a24b056806727799a4e79117da0ca39370a24b820f5cf68de14c3aa41cec69f',
    '/audio/figmeridian/keyboards/dusk-strings.mp3': '62dcfff2bdd96128c8c85c92035702d6a5d9f783df10cf2c500c2dde03d47ae9',
    '/audio/lessons/split-flat.mp3': '73dbc613f77b254edb37d6bd5ef253690c9ea9ecae580a86fdcc59887e2a4a65',
    '/audio/lessons/split-pick.mp3': 'ca57217487f8f70f9bfd4ce8423eea2847be1f595f8aefe20ccafc31e594ce86',
    '/audio/lessons/split-ring.mp3': 'df9ec186746ced6641c3dcfbebec46681aa468ab151bff3beb891a091f5772c5',
    '/audio/lessons/split-both.mp3': '766410fddf1bfd0a5fc96dc48e1e4f87668f5f8b074c24d38f2fbba13b8f63e7',
    '/audio/lessons/split-sparkle.mp3': '304178d25984807f058988b165179a54cadbd8995ca3358738725720516c8001',
    '/audio/figonseteq/before.mp3': 'a0764e7c6db0faa285ce1cf72d734daf9c0342ae8da1e7e5bbf4fdf2135f2788',
    '/audio/figonseteq/transient.mp3': 'da60fe6ab37487dcff97f6da316a291a9e83b47eb5dc165248017782fb369fe4',
    '/audio/figonseteq/tonal.mp3': 'a9b9235e7b1d78add0c32030c78dd8aaf1f2307e718536a362d2340a3e1ed9b0',
    '/audio/figonseteq/sparkle.mp3': '41643baf7bdbfb1e930cfac795d54379384754540b51a05912f13b037048c57e',
}


def check_demo_url(url):
    src = urlsplit(url)
    file = path_for(src.path)
    check(file.is_file() and src.query == 'v=' + hashlib.sha256(file.read_bytes()).hexdigest()[:10],
          src.path, 'missing demo or stale cache key')


def check_verb_demos(reverb):
    def clip_names(buttons):
        return [Path(urlsplit(b['data-src']).path).stem for b in buttons]

    verb_dir = 'audio/figverb-' + RELEASES['figverb']['demoVersion'] + '/'
    tide_dir = verb_dir + 'night-tide/'
    board = reverb.select_one('.rig-board[data-clean-dir="/audio/figamp/chain/"]')
    check(board and board.get('data-night-tide-dir') == '/' + tide_dir + 'chain/',
          'FigVERB', 'missing Night Tide or clean Singer chain')
    combinations = ['di'] + [format(i, '04b') for i in range(16)]
    chain = [path_for(tide_dir + 'chain/' + key + '.mp3') for key in combinations]
    digests = [hashlib.sha256(f.read_bytes()).hexdigest() for f in chain if f.is_file()]
    version = hashlib.sha256(''.join(digests).encode()).hexdigest()[:10]
    check(len(set(digests)) == len(chain) and version in (ROOT / 'chain.js').read_text(),
          'FigVERB', 'missing or duplicate chain takes, or stale Night Tide cache key')

    choices = reverb.select('#presets[data-riff-set] [data-choose-riff]')
    check([(b['data-choose-riff'], b['aria-pressed']) for b in choices] ==
          [('verb-night-tide', 'true'), ('verb-singer', 'false')], 'FigVERB', 'riff selector')
    presets = reverb.select('#presets .listen')
    hero = reverb.select('.hero .listen')
    stereo = reverb.select('#whats-new .listen')
    check(len(presets) == len(set(clip_names(presets))) == RELEASES['figverb']['presets'] + 1
          and clip_names(presets[:1]) == ['dry']
          and clip_names(hero) == ['dry', 'stereo-swells']
          and clip_names(stereo) == ['stereo-0', 'stereo-100']
          and all(b.get('data-riff') == 'verb-night-tide'
                  and b['data-src'].startswith(tide_dir) for b in hero + stereo + presets),
          'FigVERB', 'Night Tide reference, presets or stereo comparison')
    for button in presets:
        alt = button.get('data-alt-src', '')
        check(urlsplit(alt).path == verb_dir + Path(urlsplit(button['data-src']).path).name,
              'FigVERB', 'missing or mismatched Singer preview ' + alt)
        check_demo_url(alt)
    for button in hero + stereo + presets:
        check_demo_url(button['data-src'])


def check_demos(docs, short, chat):
    guides = SITE + 'guides/'
    examples = [
        ('getting-started-with-figamp/', 'short-stops', ['Short-Stops.figamp', 'Short-Stops-DI.wav'], []),
        ('tape-before-or-after-compression/', 'settings', ['Tape-Into-Glue-80BPM.wav'], ['Tape Into Glue']),
        ('getting-started-with-figmeridian/', 'horizon-chords', ['Horizon-Chords.mid'],
         ['Arp Copper Coil', 'Arp Starlight']),
    ]
    for path, digest in DEMO_FILES.items():
        asset = path_for(path)
        check(asset.is_file() and hashlib.sha256(asset.read_bytes()).hexdigest() == digest,
              path, 'missing or changed since audio verification')
    faq = docs[SITE + 'faq.html']
    for route, target, files, names in examples:
        url = guides + route
        doc = docs[url]
        href = '/guides/' + route + '#' + target
        check(doc.find(id=target) and faq.find('a', href=href) and SITE.rstrip('/') + href in short
              and 'url("' + href + '")' in chat, url, 'demo missing from a help channel')
        for name in files:
            path = '/downloads/lessons/' + name
            check(path in DEMO_FILES and doc.select_one(f'a[download="{name}"][href="{path}"]'), url, 'missing ' + name)
        if names:
            check([n.text for n in doc.select('.preset-name')] == names and
                  doc.select_one('script[src^="/preset-copy.js"]'), url, 'preset search')
    amp = docs[guides + examples[0][0]]
    # The display shows the mode-scaled decay, not the raw knob value.
    verb = docs[guides + 'getting-started-with-figverb/']
    for name, decay, examples in (
        ('Crunch Room', '608 ms', [docs[SITE].select_one('#steel-settings'), amp.select_one('#short-stops')]),
        ('Clean Chamber', '1.74 s', [docs[guides + 'guitar-reverb-without-mud/'].select_one('#pre-delay')]),
    ):
        preset = next((el for el in verb.select('p') if name in el.text and el.find('small')), None)
        check(preset and decay in preset.text and all(el and name in el.text and decay in el.text for el in examples),
              name, 'match the mode-specific decay shown in FigVERB')
    clips = [x['data-src'] for x in amp.select('#short-stops .listen[data-riff="short-stops"]')]
    expected = [path for path in DEMO_FILES if path.startswith('/audio/lessons/short-stops-') and path.endswith('.mp3')]
    check(clips == expected == [x['href'] for x in amp.select('#short-stops noscript a')]
          and amp.select_one('script[src^="/audio-demos.js"]'), 'Short Stops', 'A/B playback or fallback')
    onset = docs[SITE + 'figonseteq.html']
    guide = docs[SITE + 'guides/getting-started-with-figonseteq/']
    version = RELEASES['figonseteq']['version']
    shots = {f'img/figonseteq{view}-{version}.png' for view in ('', '-match', '-rust-piston')}
    for url, page in docs.items():
        images = {img['src'].lstrip('/') for img in page.select('img[src*="img/figonseteq-"]')}
        check(images <= shots, url, 'outdated FigOnset EQ screenshot')
    check(all(onset.select_one(f'img[src="{path}"]') for path in shots)
          and all(page.select_one(f'img[src$="img/figonseteq-{version}.png"]') for page in (docs[SITE], guide))
          and f'img/figonseteq-rust-piston-{version}.png' in chat, 'FigOnset EQ', 'missing current screenshot')
    for page in (onset, guide):
        copy = visible(page.main)
        check(all(label in copy for label in ('Attack', 'Body', 'Onset Engine'))
              and not re.search(r'\b(?:transient|tonal|split engine|solo [tns])\b', copy, re.I),
              'FigOnset EQ', 'outdated control name')
    passes = [p for p in DEMO_FILES if p.startswith('/audio/lessons/split-')]
    clips = onset.select('#pick-attack .listen[data-riff="sparkle-12"]')
    check([urlsplit(b['data-src']).path for b in clips] == passes
          and [b['data-src'] for b in clips] == [a['href'] for a in onset.select('#pick-attack noscript a')]
          and [b['aria-label'] for b in clips] == ['Flat', 'Attack +3 dB', 'Body −2 dB', 'Both moves', 'Full Sparkle preset'],
          'FigOnset EQ', 'tuned comparison, labels or fallback')
    solos = onset.select('.split-solo .listen[data-riff="split-clean"]')
    check(['/' + urlsplit(b['data-src']).path for b in solos] ==
          [p for p in DEMO_FILES if p.startswith('/audio/figonseteq/')]
          and [b.get_text(strip=True) for b in solos] == ['Original', 'Attack', 'Body', 'Full EQ'],
          'FigOnset EQ', 'tuned guitar solos or labels')
    echo = docs[SITE + 'figecho.html']
    echo_guide = docs[guides + 'getting-started-with-figecho/']
    root = '/audio/figecho-' + RELEASES['figecho']['demoVersion'] + '/'
    sounds = ['amp', 'memphis', 'velvet', 'ping-pong']
    clean = [root + 'clean-' + name + '.mp3' for name in sounds]
    stops = [root + name + '.mp3' for name in sounds]
    night = [root + 'night-tide-' + name + '.mp3' for name in sounds]
    check(all(path in DEMO_FILES for path in night + clean + stops),
          'FigEcho', 'missing reference file')
    for selector, riff, clips in (('#listen .grid', 'echo-night-tide', night),
                                  ('#clean-riff', 'echo-clean', clean)):
        players = echo.select(f'{selector} .listen[data-riff="{riff}"]')
        check([b['data-src'] for b in players] == clips, 'FigEcho', riff + ' comparison')
    check([a['href'] for a in echo.select('#listen noscript a')] == night + clean,
          'FigEcho', 'audio fallback links')
    check([t.text for t in echo.select('#listen .grid .t')] == ['0:22'] * len(night)
          and [t.text.split(' · ')[0] for t in echo.select('#listen .card .tag')[1:]]
          == ['156.25 ms', '312.5 ms', '625 ms'],
          'FigEcho', 'Night Tide durations or triplet timings')
    for page, riff, clips in ((docs[SITE], 'echo-clean', clean), (echo, 'echo-night-tide', night)):
        buttons = page.select(f'.audition .listen[data-riff="{riff}"]')
        check([b['data-src'] for b in buttons] == [clips[0], clips[-1]],
              'FigEcho', riff + ' preview')
    guide_clips = echo_guide.select('.audition .listen[data-riff="echo-stops"]')
    check([urlsplit(b['data-src']).path for b in guide_clips] == stops,
          'FigEcho', 'Short Stops guide comparison')
    reverb = docs[SITE + 'figverb.html']
    check_verb_demos(reverb)
    for page in (docs[SITE], echo, echo_guide, reverb):
        check(page.select_one('script[src*="audio-demos.js"]'), page.title.text, 'missing player')
    for button in guide_clips:
        check_demo_url(button['data-src'])
    meridian = docs[SITE + 'figmeridian.html']
    keyboards = [path for path in DEMO_FILES if path.startswith('/audio/figmeridian/keyboards/')]
    buttons = meridian.select('#keyboards .listen[data-riff="meridian-keyboards"]')
    check([b.select_one('strong').text for b in buttons] == ['Stage 73', 'Amber Brass', 'Dusk Strings']
          and ['/' + b['data-src'] for b in buttons] == keyboards
          and ['/' + a['href'] for a in meridian.select('#keyboards noscript a')] == keyboards
          and meridian.select_one('script[src^="meridian-arps.js"]'),
          'FigMeridian', 'keyboard comparisons or fallback')
    check(meridian.select_one('#horizon a[download][href="/downloads/lessons/Horizon-Chords.mid"]'),
          'FigMeridian', 'missing companion MIDI')


def check_trial_help(docs, chat):
    support = docs[SITE + 'support.html']
    for target in ('free-activation', 'installer-warning', 'trial-ended'):
        check(support.find(id=target) and support.find('a', href='#' + target), target, 'missing help shortcut')
    for slug, release in RELEASES.items():
        if not release['priceUSD']:
            check(support.select_one(f'#free-activation a[href="{STORE}buy/{slug}"]'), slug, 'free license')
            continue
        link = support.select_one(f'#trial-purchase a[href^="{checkout_url(slug)}?"]')
        tags = parse_qs(urlsplit(link['href']).query) if link else {}
        check(link and release['name'] in visible(link) and tags.get('utm_medium') == ['support']
              and tags.get('utm_content') == ['support_trial_end_' + slug], slug, 'trial checkout')
    check('support.html#trial-ended' in chat and 'support.html#free-activation' in chat,
          'assistant', 'activation shortcuts')


def check_sale_prices(url, doc):
    """Every price needs a product, including prices grouped in the FAQ."""
    for el in doc.select('[data-price]'):
        keys = el.get('data-price-for', '').split()
        if not keys or any(k not in RELEASES for k in keys):
            check(False, url, 'price missing a product ID')
            continue
        for key in keys:
            item = RELEASES[key]
            check(visible(el) == f'${item["priceUSD"]}', url, 'checkout amount for ' + key)
            check(item['sale'] == RELEASES[keys[0]]['sale'], url, 'different promotions sharing a price')
            if el.find_parent(class_='hero') and el.find_parent('a', href=True):
                dest = urlsplit(el.find_parent('a')['href']).path
                if '/buy/' in dest:
                    check(dest.rstrip('/').endswith('/' + key), url, 'price on wrong checkout link')
    regular = {f'${record["priceUSD"]}' for record in RELEASES.values() if record['sale']}
    page = BeautifulSoup(str(doc.body), 'html.parser')
    for el in page.select('[data-price], [data-sale], [data-split-offer], [data-meridian-offer], script, style'):
        el.decompose()
    left = regular & set(re.findall(r'\$\d+', visible(page)))
    check(not left, url, 'price without data-price ' + ' '.join(sorted(left)))


def check_names_and_license(url, doc):
    """Every footer covers other companies' names, and every buy box says that buying means a license."""
    footer = visible(doc.footer) if doc.footer else ''
    check("Those companies don't sponsor or endorse Fig Pro Audio." in footer
          or 'are trademarks of their respective owners' in footer, url, "other companies' names in the footer")
    for link in doc.select('a[href*="/buy/"]'):
        slug = urlsplit(link['href']).path.rstrip('/').split('/')[-1]
        if not RELEASES.get(slug, {}).get('priceUSD') or link.find_parent(class_='ctas'):
            continue
        if link.find_parent('nav'):
            check('license' in visible(link) and '2 computers' in link.get('aria-label', ''),
                  url, 'missing license in navigation purchase link')
        else:
            box = link.parent
            if url == SITE + 'support.html':
                box = box.find_previous_sibling('p')
            check(box and '2' in visible(box) and 'computers' in visible(box)
                  and box.select_one('a[href="/terms.html#license"]'), url,
                  'missing license terms near ' + visible(link))
    for button in doc.select('.ctas a[href*="/buy/"]'):
        box = button.find_parent(class_='buy') or button.find_parent(class_='ctas').parent
        check(re.search(r'gives you a license to use it on 2 computers', visible(box))
              and box.select_one('a[href="/terms.html#license"]'), url, 'license line beside ' + visible(button))
        check('Yours to keep' not in visible(box), url, 'buy box promises ownership')


def check_vst(where, text):
    """Steinberg asks for the (R) sign the first time and the credit on every page that names VST."""
    credit = 'VST is a registered trademark of Steinberg Media Technologies GmbH.'
    rest = text.replace(credit, '')
    if 'VST' in rest:
        check(credit in text, where, 'VST credit')
        check(rest[rest.index('VST'):].startswith('VST\N{REGISTERED SIGN}'), where, 'first VST needs the registered sign')


def check_release(slug, record, docs, summary, chat, store):
    name = record['name']
    version = record['version']
    count = record['presets']
    price = record['priceUSD']
    customer = record['customerOffer']
    doc = docs[record['source']]
    guide = docs[SITE + 'guides/getting-started-with-' + record.get('pageSlug', slug) + '/']
    data = next(n for n in nodes(doc) if n['@type'] == 'SoftwareApplication')
    if slug == 'figamp':
        why = docs[SITE + 'why.html']
        check(f'{name} {version} · Guitar & Bass' in visible(why.select_one('.hero'))
              and f'{count} factory presets' in visible(why.main), 'Why FigAMP', 'release or preset count')
        check(visible(why.select_one('.buy .price')) == f'${price}'
              and why.select_one(f'.buy a[href="{record["distribution"]}"]'), 'Why FigAMP', 'price or download')
        images = [why.find(property='og:image')['content']]
        for img in why.select('main img'):
            images.append(img['src'])
            if img.parent.name == 'a':
                images.append(img.parent['href'])
            images.extend(item.split()[0] for item in img.get('srcset', '').split(',') if item.strip())
        for image in set(images):
            check(version in image and path_for(image).is_file(), 'Why FigAMP', 'missing or outdated ' + image)
    if slug == 'figonseteq':
        # Only the two noindex handoffs use the licensed Moonbase key.
        legacy = 'figspliteq'
        check('alternateName' not in data, name, 'unexpected alternate name')
        check(record['distribution'] == SITE + 'download/figonseteq/', name, 'download identity')
        for action in ('buy', 'download'):
            route = SITE + action + '/' + slug + '/'
            handoff = BeautifulSoup(path_for(route).read_text(), 'html.parser')
            target = STORE + action + '/' + legacy
            check(route not in docs and handoff.select_one('meta[name=robots][content=noindex]')
                  and handoff.select_one(f'#store[href="{target}"]')
                  and handoff.select_one(f'meta[http-equiv=refresh][content="0; url={target}"]')
                  and 'location.replace(destination.href)' in str(handoff), name, 'store route ' + action)
            check_public_copy(route, visible(handoff))
        page_slug = slug
        for old, new in [(legacy + '.html', page_slug + '.html'),
                         ('guides/getting-started-with-' + legacy + '/', 'guides/getting-started-with-' + page_slug + '/')]:
            check(SITE + old not in docs and SITE + new in docs, name, 'redirect in sitemap')
            stub = BeautifulSoup(path_for(SITE + old).read_text(), 'html.parser')
            check_public_copy(old, str(stub))
            check(stub.select_one(f'link[rel=canonical][href="{SITE + new}"]')
                  and stub.select_one(f'a[href="/{new}"]')
                  and stub.select_one(f'meta[http-equiv=refresh][content="0; url=/{new}"]')
                  and f'location.replace("/{new}" + location.search + location.hash)' in str(stub),
                  name, 'legacy link ' + old)
        for url, page in docs.items():
            check(not page.select_one(f'a[href*="{legacy}.html"], a[href*="with-{legacy}/"], img[src*="img/{legacy}-"], img[src*="logos/{legacy}-"]'),
                  url, 'stale internal product link or image')
            check(page.select_one(f'a[href$="{page_slug}.html"] img[src$="logos/{page_slug}-96.png"]'),
                  url, 'missing navigation logo')
        for size in (96, 256, 512):
            check((ROOT / 'img' / 'logos' / f'{page_slug}-{size}.png').is_file(), name, 'missing badge ' + str(size))
        check(record.get('verified') and not record.get('releaseStatus'), name, 'release has not been verified')
        check(doc.select_one('a[href="https://github.com/figrec-png/FigOnsetEQ-Releases/releases/tag/v' + version + '"]'),
              name, 'missing release checksums')
    offer = data['offers']
    hero = visible(doc.select_one('.hero'))
    faq = docs[SITE + 'faq.html'].main
    price_faq = faq.find('h3', string='How much do Fig plugins cost?').find_next_sibling().text
    description = next(line for line in summary.splitlines() if line.startswith('- [' + name + ']'))
    card = chat.split('    ' + slug + ': {', 1)[1].split('\n    }', 1)[0]
    check(visible(doc.select_one('.buy .price')) == f'${price}', name, 'visible price')
    check(data['name'] == name and data['softwareVersion'] == version, name, 'software version')
    check(data['url'] == record['source'] and data['downloadUrl'] == record['distribution'],
          name, 'software URL')
    check(offer['priceCurrency'] == 'USD' and float(offer['price']) == price and
          offer['url'] in (record['source'], checkout_url(slug)), name, 'structured offer')
    for placement in doc.select('.hero a[href*="/buy/"], .buy a[href*="/buy/"]'):
        if price and placement.get('href').split('?')[0] == checkout_url(slug):
            amounts = re.findall(r'\$(\d+)', visible(placement))
            check(not amounts or int(amounts[-1]) == price, name, 'checkout amount')
    check(version in data['image'] and version in hero and version in description, name, 'release copy')
    check(version in visible(guide.select_one('.fpa-byline')), name, 'guide version')
    for page in (doc, guide):
        check(version in page.find(property='og:image')['content'], name, 'preview version')
        check(page.select_one(f'a[href="{record["distribution"]}"]'), name, 'missing download')
        for preview in page.select('meta[property^="og:"],meta[name=description]'):
            for v in re.findall(r'\b\d+\.\d+\.\d+\b', preview['content']):
                check(v == version, name, 'preview mentions ' + v)
    plain = hero.replace('\N{REGISTERED SIGN}', '')
    check(f'macOS {record["macOS"]} · {record["formats"]}' in plain and
          f'Windows {record["windows"]} · {record["formats"].removeprefix("AU, ")}' in plain,
          name, 'platforms or formats in hero')
    check(f'macOS {record["macOS"].rstrip("+")}' in str(data['operatingSystem']) and
          'Windows' in str(data['operatingSystem']), name, 'structured operating systems')
    for fmt in ['AU', 'VST3', 'standalone', 'CLAP']:
        check((fmt in record['formats']) == (fmt in data['applicationSubCategory']), name, 'format ' + fmt)
    for content, label in [(' '.join(data['featureList']), 'features'), (card, 'assistant'),
                           (description, 'summary'), (visible(doc.main), 'product')]:
        check(re.search(rf'\b{count} (?:[\w-]+ ){{0,3}}(?:presets|sounds)\b', content, re.I),
              name, label + ' preset count')
    for label, text in [('FAQ', faq.text), ('assistant', chat), ('support', docs[record['support']].main.text),
                        ('guide', guide.main.text), ('summary', description)]:
        for v in re.findall(re.escape(name) + r'[- ](?:[vV](?:ersion )?)?(\d+\.\d+\.\d+)', text):
            check(v == version, name, f'{label} mentions {v}')
    check(version in card and f'macOS {record["macOS"].rstrip("+")}' in card, name, 'assistant version/platform')
    check(record['macInstaller'] in card.lower() and record['windowsInstaller'] in card.lower()
          and record['windowsInstaller'] + ' installer' in hero.lower(), name, 'installer status')
    access = record['access']
    if price:
        endings = {'bypass': 'pass audio through unprocessed', 'silence': 'goes silent until activation',
                   'two seconds of silence every 45 seconds': 'drops out for two seconds every 45 seconds'}
        for copy in (faq.text, chat, summary):
            check(endings[access['ends']] in copy, name, 'trial ending')
        check(f'{access["trialDays"]}-day' in hero and
              ('prepares' if 'editor' in access['starts'] else 'first load') in hero, name, 'trial start')
        check(f'${price}' in hero and f'${price}' in description, name, 'buyer price')
        check(any(name in sentence and f'${price}' in sentence for sentence in price_faq.split('. ')),
              name, 'FAQ price')
    else:
        check(access['activation'] in hero and 'free account' in hero.lower() and
              access['activation'] in card and 'free' in description.lower(), name, 'free activation')
    check(f'price: {price},' in card and 'validThrough' not in offer, name, 'assistant or offer price')
    if customer:
        key, end, amount = customer['key'], customer['until'], customer['priceUSD']
        check(datetime.now(timezone.utc) < datetime.fromisoformat(end), name, 'customer offer has ended, remove it before publishing')
        check(f'{key}: "{end}"' in store and f'offer: "{key}"' in card and
              f'or ${amount} for past paid customers' in chat, name, 'customer offer in the store script or assistant')
        clock = datetime.fromisoformat(end).strftime('%I:%M %p').lstrip('0') + ' Pacific'
        for copy in (description, price_faq, hero, visible(doc.select_one('.buy')), docs[record['support']].main.text):
            check(clock in copy and f'${amount}' in copy and
                  'purchase email' in copy and 'Free downloads alone' in copy, name, 'customer offer terms')
        check(len(doc.select(f'[data-{key}-offer] time[datetime="{end}"]')) == 2, name, 'customer offer timestamps')
    sale = record['sale']
    if slug == 'figamp':
        check(price == 49 and record['msrpUSD'] == 99 and sale is None, name, 'FigAMP offer')
        check('msrp: 99' in card and 'MSRP $99' in price_faq and 'MSRP $99' in description,
              name, 'missing sale price or MSRP')
        for page in (doc, docs[SITE + 'why.html']):
            buy = page.select_one('.buy')
            check('MSRP $99' in visible(buy) and 'Sale price' in visible(buy)
                  and not buy.select('[data-sale]') and not page.select('[data-price-for="figamp"][hidden]'),
                  name, 'FigAMP stays at the sale price until manually changed')
            check(buy.select_one('.price[data-price-for="figamp"]'),
                  name, 'FigAMP checkout price needs its own product ID')
    if sale:
        check(datetime.now(timezone.utc) < datetime.fromisoformat(sale['until']), name, 'sale has ended, remove it before publishing')
        check(f'from: "{sale["from"]}"' in store and f'until: "{sale["until"]}"' in store
              and f'{slug}: "${sale["priceUSD"]}"' in store, name, 'sale dates or price in the store script')
        for page in [doc] + ([docs[SITE + 'why.html']] if slug == 'figamp' else []):
            wording = page.select('.buy [data-sale][hidden]')
            check(len(wording) == 2 and wording[1].select_one(f'time[datetime="{sale["until"]}"]')
                  and f'The regular price is ${price}.' in visible(wording[1]), name, 'sale wording by the price')
    if 'includedUpdates' in record:
        for copy in [faq.text, chat, description, docs[SITE + 'terms.html'].main.text]:
            check(record['includedUpdates'] in copy, name, 'update coverage')


def check_distribution(docs, chat):
    """Match product, installer, checksum and activation help to the shipping release."""
    support = docs[SITE + 'support.html']
    for slug, product in RELEASES.items():
        name = product['name']
        version = product['version']
        path = product['checksums']
        check(support.select_one(f'#checksums a[href="{path}"]')
              and support.select_one(f'#checksums a[href="{product["distribution"]}"]'),
              name, 'missing installer or checksum in support')
        check(path == f'/downloads/{slug}-{version}/SHA256SUMS.txt', name, 'checksum version')
        file = path_for(path)
        lines = file.read_text().splitlines() if file.is_file() else []
        # The packaged file prefix for FigTECH EQ includes a hyphen.
        prefix = 'FigTECH-EQ' if slug == 'figtecheq' else name.replace(' ', '')
        pair = {f'{prefix}-{version}-{suffix}' for suffix in ('Mac.pkg', 'Windows-Setup.exe')}
        check(len(lines) == 2 and all(re.fullmatch(r'[0-9a-f]{64}  [\w.-]+', line) for line in lines)
              and {line[66:] for line in lines} == pair and lines[0][:64] != lines[1][:64],
              name, 'expected Mac and Windows SHA-256 checksums')
        check(product['access']['computers'] == (1 if slug == 'figverb' else 2), name, 'activation limit')
    for label, content in [('FAQ', visible(docs[SITE + 'faq.html'].main)),
                           ('Support', visible(support.main)), ('chat', chat)]:
        check('Each paid license covers 2' in content and 'FigGutEQ license covers 2' in content
              and 'FigVERB license covers one' in content, label, 'paid and free activation limits')
        check('1.4.3 or earlier' in content and '1.4.4' in content, label, 'FigOnset EQ migration boundary')
    heads = docs[SITE].select('.card.amp a.amp-zoom')
    check(len(heads) == 8 and len({a['href'] for a in heads}) == 8, 'FigAMP', 'eight enlarged amp heads')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true', help='refresh FAQ schema, cache keys and llms-full.txt')
    write = parser.parse_args().write
    docs = load_pages(write)
    short = (ROOT / 'llms.txt').read_text()
    chat = (ROOT / 'chat.js').read_text()
    store = (ROOT / 'store.js').read_text()
    full = ROOT / 'llms-full.txt'
    for path in re.findall(r'url\("/([^"?]+)', (ROOT / 'style.css').read_text()):
        check((ROOT / path).is_file(), 'style.css', 'missing ' + path)
    check_public_copy('llms.txt', short)
    check_vst('llms.txt', short)
    check_public_copy('chat.js', chat)
    check_public_copy('store.js', store)
    sale_prices = dict(re.findall(r'\b(fig[a-z]+): "\$(\d+\.\d{2})"', store))
    expected = {slug: str(item['sale']['priceUSD']) for slug, item in RELEASES.items() if item['sale']}
    check(sale_prices == expected, 'store.js', 'scheduled prices must match the selected products')
    chain = (ROOT / 'chain.js').read_text()
    check_public_copy('chain.js', chain)
    check('terms.html#license' in chat and 'terms.html#license' in chain, 'chat.js and chain.js', 'license line')
    parts = [short.strip()]
    for url, doc in docs.items():
        check_public_copy(url, str(doc))
        check_metadata(url, doc)
        check_sale_prices(url, doc)
        check_names_and_license(url, doc)
        check_vst(url, visible(doc.body))
        if doc.select_one('header.top'):
            check(doc.body.find('a').get('href') == '#main' and doc.main.get('id') == 'main', url, 'skip link')
        parts.append(f'## Page: {url}\n\n{reader_text(url, doc)}')
    refresh(full, full.read_text(), '\n\n'.join(parts) + '\n', write)
    # Each listening question should lead to the same destination in chat and in the FAQ.
    for link in docs[SITE + 'faq.html'].select('#listening ~ p a[href]'):
        if link.find_previous('h2').get('id') == 'listening':
            check('url("' + link['href'] + '")' in chat, link['href'], 'missing assistant lesson')
    for link in re.findall(r'\]\((https://figproaudio\.com/[^)]+)\)', short):
        page = link.split('#')[0].split('?')[0]
        fragment = urlsplit(link).fragment
        check(path_for(page).is_file() and
              (not fragment or page in docs and docs[page].find(id=fragment)), link, 'summary link')
    placements = check_links(docs)
    check_demos(docs, short, chat)
    check_trial_help(docs, chat)
    check_distribution(docs, chat)
    for slug, record in RELEASES.items():
        check_release(slug, record, docs, short, chat, store)
    print(f'{len(docs)} pages, {len(RELEASES)} releases, {placements} tagged checkout links.')
    if errors:
        raise SystemExit('\n'.join(errors))
    print('All checks passed.')


if __name__ == '__main__':
    main()
