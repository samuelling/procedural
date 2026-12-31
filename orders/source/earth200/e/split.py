# the packed pieces of the whole Earth, one file each: data/earth/
import pickle, os, glob
os.chdir('/home/claude/w200'); os.makedirs('data/earth', exist_ok=True); [os.remove(f) for f in glob.glob('data/earth/*')]; n = 0
for f, skip in (('e/hts.pkl', ('m18', 'f162')), ('e/cov.pkl', ('cm18', 'cf162'))):
    for k, b in pickle.load(open(f, 'rb')).items():
        if len(b) and k not in skip: open(f'data/earth/{k}.bin', 'wb').write(b); n += len(b)
print('earth', n, len(os.listdir('data/earth')), 'pieces')
