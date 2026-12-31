# the manner of building of every country, one letter each, in the order in which the towns are packed (codes sorted, only those with towns)
import json
G='/tmp/gn/x/geonamescache/data/'
D=json.load(open(G+'cities500.json')); L={k:v['name'] for k,v in json.load(open(G+'countries.json')).items()}
C=json.load(open('/tmp/lands_in_pack.json'))
M={}
def s(k,t):
    for c in t.split(): M[c]=k
s('0','US CA GU MP BM AU NZ NF CC CX FK SH')
s('1','AT BE CH DE DK FR LU LI NL CZ SK PL HU SI RO BG MD RS BA MK XK GB IE IM JE GG EE LV LT PM')
s('6','ES PT IT GR CY MT HR AL MC SM VA AD GI ME TR')
s('8','NO SE FI IS FO GL AX SJ')
s('9','RU BY UA KZ KG MN GE AM AZ')
s('2','JP')
s('g','CN KR KP TW HK MO')
s('3','MA DZ TN LY EG EH SA YE OM AE QA BH KW IQ IR SY JO PS IL LB AF TM UZ TJ')
s('f','MR ML NE TD SD ER DJ SO BF SN GM')
s('a','IN PK BD NP BT LK MV')
s('e','ZA NA BW SZ LS ZW')
s('c','MX GT HN SV NI CR PA CO VE EC PE BO CL AR UY PY BR CU DO PR GF')
s('d','ID PH MY TH VN KH LA MM BN TL PG SB VU FJ WS TO KI TV NR FM MH PW CK NU TK WF PF NC AS SG MU RE SC YT KM MG CV ST BZ GY SR HT JM TT BB BS AG AI AW BL BQ CW DM GD GP KN KY LC MF MQ MS SX TC VC VG VI IO')
o=''.join(M.get(c,'b') for c in C); print(len(o)); print(o); print([c for c in C if c not in M])
open('/home/claude/w200/ed/how.txt','w').write(o)
