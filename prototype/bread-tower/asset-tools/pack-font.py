#!/usr/bin/env python3
"""Cuts the Jua font (SIL OFL 1.1, assets/fonts/OFL.txt) down to the letters the game shows.
Run again after changing any words: python3 asset-tools/pack-font.py <Jua-Regular.ttf>
Needs fontTools and brotli.
"""
import os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
text = ''.join(open(os.path.join(HERE, f), encoding='utf8').read() for f in ('game.js', 'tower.js', 'rank.js'))
chars = {c for c in text if ord(c) >= 32} | set(map(chr, range(32, 127)))
font = TTFont(sys.argv[1])
missing = sorted(c for c in chars if ord(c) not in font.getBestCmap())
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.notdef_outline = True; o.name_IDs = ['*']
s = subset.Subsetter(o); s.populate(text=''.join(chars)); s.subset(font); font.flavor = 'woff2'
font.save(os.path.join(HERE, 'assets', 'fonts', 'jua-subset.woff2'))
open(os.path.join(HERE, 'asset-tools', 'jua-letters.txt'), 'w', encoding='utf8').write(''.join(sorted(c for c in chars if ord(c) in s.unicodes_requested)) + '\n')      # check.mjs compares the words with this
print('not in Jua, drawn with the system font:', ' '.join(missing))
