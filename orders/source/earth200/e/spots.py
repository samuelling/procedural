# the list of measured places for the page and for the packer
import sys, json, os; sys.path.insert(0, '/home/claude/w200/pl'); from common import PL
S = [[p.k, p.ca, p.co, int(p.c)] for p in PL if os.path.exists(f'/home/claude/w200/data/pl/{p.k}.bin')]; json.dump(S, open('/home/claude/w200/data/spots.json', 'w')); open('/home/claude/w200/s/spots20.js', 'w').write('// the finely measured places: name, middle, metres to a cell of the finest square (written by e/spots.py)\nexport const SPOTS = ' + json.dumps(S, separators=(',', ':')) + ';\n'); print(len(S), 'places')
