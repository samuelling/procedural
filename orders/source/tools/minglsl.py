# minifies GLSL: strips comments and spaces (keeps #version line); renaming is done by hand in the source
import re, sys
def mini(g):
    ver = ''
    m = re.match(r'\s*(#version[^\n]*)\n', g)
    if m: ver = m.group(1) + '\n'; g = g[m.end():]
    g = re.sub(r'//[^\n]*', '', g); g = re.sub(r'/\*.*?\*/', '', g, flags=re.S)
    g = re.sub(r'\s+', ' ', g).strip()
    g = re.sub(r' ?([{}()=+\-*/,;<>?:&|!\[\]]) ?', r'\1', g)
    g = re.sub(r'(?<![\w.])0\.(\d)', r'.\1', g); g = re.sub(r'(\d)\.0(?!\d)', r'\1.', g)
    return ver + g
if __name__ == '__main__': sys.stdout.write(mini(open(sys.argv[1]).read()))
