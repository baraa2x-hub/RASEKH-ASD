#!/usr/bin/env python3
"""Copy What's New from the add-in to the My Rasekh page. Run it when a version is published.

  python3 tools/sync-whatsnew.py <changelog.json> <art folder> <published version> [page folder, default my]

Only the published version and older ones are copied, so unpublished builds never show on the site.
Stops with an error if a version has no picture of its own.
"""
import json, pathlib, shutil, sys

if len(sys.argv) < 4:
    sys.exit(__doc__)
src, art, top = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3]
page = pathlib.Path(sys.argv[4] if len(sys.argv) > 4 else 'my')
num = lambda v: [int(x) for x in v.split('.')]

data = json.loads(pathlib.Path(src).read_text(encoding='utf-8-sig'))
data['versions'] = [v for v in data['versions'] if num(v['version']) <= num(top)]
if not data['versions'] or data['versions'][0]['version'] != top:
    sys.exit(f'{top} is not in {src}')

seen = {}
for v in data['versions']:
    name = v['hero'].get('art')
    if not name:
        sys.exit(f"{v['version']} has no picture: add WhatsNew/art/<name>.svg and set hero.art")
    if name in seen:
        sys.exit(f"{v['version']} uses the same picture as {seen[name]}: {name}")
    if not (art / f'{name}.svg').is_file():
        sys.exit(f"{v['version']}: {name}.svg is missing from {art}")
    seen[name] = v['version']

out = page / 'art'
shutil.rmtree(out, ignore_errors=True)
out.mkdir()
for name in seen:
    shutil.copyfile(art / f'{name}.svg', out / f'{name}.svg')
(page / 'changelog.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(f"{len(seen)} versions copied to {page}, newest {top}")
