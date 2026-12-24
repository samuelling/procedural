# puts the byte counts of the 20 MB rung (tools/bytes20.mjs) among the others, with a second way to cut the same bytes: place by place
import json, sys
b = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/bytes20.json')); B = json.load(open('site/bytes.json')); G = b['kids'][0]
same = [k for k in G['kids'] if k['name'].startswith('The same bytes')][0]; G['kids'] = [k for k in G['kids'] if k is not same]
json.dump({**b, 'places': same['kids']}, open('site/bytes20mb.json', 'w'), ensure_ascii=False)
G['alt'] = same['kids']; G['altName'] = 'The same bytes, place by place'; G['wasName'] = 'The same bytes, by what they say'; B['20mb'] = b; json.dump(B, open('site/bytes.json', 'w'), ensure_ascii=False)
print('used', b.get('used'), 'of', b.get('lim'), [(k['name'], k['b']) for k in b['kids']])
