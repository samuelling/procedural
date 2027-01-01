# the shops that really stand there (Overture Maps, places theme): which of them have a front on the street, and what kind they are
import sys, re, json, math, pickle, os; from common import *; import duckdb, numpy as np
c = duckdb.connect(); c.execute("LOAD spatial; SET enable_progress_bar=false")
# kinds of front: 0 clothes, 1 food and groceries, 2 café or bakery, 3 restaurant, 4 bar or pub, 5 hair, nails, beauty, 6 chemist, 7 bank, 8 phones and electronics, 9 books, gifts, toys, art, 10 home, hardware, furniture, 11 laundry, repairs, post, 12 hotel, 13 supermarket or big shop, 14 cinema, theatre, gallery, museum shop, 15 jewels, glasses, watches, 16 any other shop
def kind(cat, tax, name):
    t = ' '.join([cat or ''] + list(tax or [])); a = (tax or [''])[0]; s = lambda *w: any(x in t for x in w)
    if a == 'food_and_drink':
        if s('bakery', 'coffee', 'cafe', 'tea_room', 'donut', 'dessert', 'ice_cream', 'non_alcoholic', 'juice', 'smoothie', 'patisserie', 'bagel'): return 2
        if s('alcoholic', 'bar', 'pub', 'brewery', 'wine_bar', 'lounge', 'nightlife'): return 4
        return 3
    if a == 'shopping':
        if s('pharmacy', 'drugstore', 'drug_store'): return 6
        if s('supermarket', 'grocery', 'department_store', 'shopping_center', 'shopping_mall', 'warehouse_store', 'discount_store', 'superstore'): return 13
        if s('jewel', 'eyewear', 'optic', 'watch'): return 15
        if s('fashion', 'apparel', 'cloth', 'shoe', 'boutique', 'bag', 'lingerie', 'sporting', 'sportswear'): return 0
        if s('food_and_beverage', 'convenience', 'liquor', 'wine', 'butcher', 'cheese', 'fruit', 'fish', 'market', 'deli', 'tobacco', 'vape', 'smoke', 'kiosk', 'newsstand', 'flower', 'florist'): return 1
        if s('electronic', 'phone', 'computer', 'camera', 'audio', 'video_game'): return 8
        if s('book', 'gift', 'toy', 'souvenir', 'art', 'craft', 'music', 'stationery', 'hobby', 'antique', 'record', 'comic', 'party', 'cosmetic', 'beauty', 'perfume', 'second_hand', 'thrift', 'pawn'): return 9
        if s('furniture', 'home', 'hardware', 'kitchen', 'garden', 'paint', 'mattress', 'lighting', 'appliance', 'carpet', 'tile'): return 10
        return 16
    if a == 'lifestyle_services':
        if s('hair', 'beauty', 'nail', 'barber', 'spa', 'tanning', 'tattoo', 'massage', 'waxing', 'eyelash', 'skin'): return 5
        if s('pet', 'animal'): return 16
        return None
    if a == 'services_and_business':
        if s('laundry', 'dry_clean', 'shoe_repair', 'tailor', 'post_office', 'shipping', 'printing', 'locksmith', 'phone_repair', 'electronics_repair', 'watch_repair'): return 11
        if s('_bank', 'bank ', 'banks', 'credit_union', 'currency_exchange') and not s('investment', 'invest', 'bankruptcy'): return 7 if 'atm' not in (cat or '') else None
        if s('travel_agen'): return 16
        if s('telecommunications', 'mobile_phone'): return 8
        return None
    if a == 'travel_and_transportation': return 16 if s('travel_agen') else None
    if a == 'lodging': return 12 if s('hotel', 'hostel', 'inn') else None
    if a == 'arts_and_entertainment': return 14 if s('cinema', 'movie_theater', 'theatre', 'theater', 'art_gallery', 'arcade', 'music_venue', 'casino') else None
    if a == 'sports_and_recreation': return 16 if s('gym', 'fitness', 'yoga', 'pilates') else None
    return None
NOT = re.compile(r"\b(closed|permanently|vending|atm|law|legal|attorney|lawyer|licensed|realtor|real estate|broker|realty|immobil\w*|management|productions?|department|dept|office of|headquarters|hq|consult\w*|insurance|wealth|advisors?|mortgage|capital|holdings?|ventures|m\.?d\.?|dds|dmd|ph\.?d|dr|notary|parking|storage|warehouse|wholesale|contractors?|plumb\w*|hvac|electrician|moving|movers|limousine|limo|taxi|photograph\w*|videograph\w*|wedding|dj|catering|catered|food truck|cart|stand guy|unit|suite|apartment|residences?|lobby|room \d+|test|private|personal (chef|trainer|shopper)|freelance|by appointment|online|website|distribut\w*|import|export|logistics|manufactur\w*)\b", re.I)
SH = re.compile(r"salon|hair|nail|spa\b|beauty|barber|studio|lash|brow|gym|fit|yoga|pilates|massage|skin|wax|tattoo|cuts?\b|style|coiff|peluquer|friseur|estetic|kuaf|berber|parrucch|centro|center|centre|club|shop|store|pet|animal|vet|travel|flower|market|boutique|&| and |'s\b|’s\b|[^\x00-\x7f]{2}|\d", re.I)
def clean(n, k, br):
    n = re.sub(r'[\u200b-\u200f\ufeff\u00ad]', '', n); n = re.sub(r'\s+', ' ', n).strip(' -–—|,.·•"\'')
    if NOT.search(n): return None
    for c in (' | ', ' - ', ' – ', ' — ', ' @ ', ' (', ' /', ', ', ': ', ' • ', '|'):
        i = n.find(c)
        if i >= 4: n = n[:i]
    n = re.sub(r'\b(inc|llc|ltd|l\.l\.c|co\.,? ltd|corp|corporation|limited|gmbh|s\.?r\.?l\.?|s\.?l\.?|s\.?a\.?s?\.?|b\.?v\.?|pty|pte|plc|incorporated)\b\.?$', '', n, flags=re.I).strip(' -–—|,.·•"\'')
    if len(n) < 2 or len(n) > 34 and not br: return None
    if k in (5, 9, 14, 16) and re.fullmatch(r"[A-Z][a-zéèüöäñç]+( [A-Z]\.?)?( [A-Z][a-zA-Zéèüöäñç'-]+){1,2}", n) and not SH.search(n): return None             # (somebody's name, not a shop's)
    return n[:34]
def load(p):
    f = f'pq/{p.k}_place.parquet'
    if not os.path.exists(f): return []
    try: R = c.execute(f"SELECT name, cat, tax, conf, st, brand, addr, ST_X(geometry), ST_Y(geometry), common FROM '{f}'").fetchall()
    except Exception: return []
    kx = KX * math.cos(math.radians(p.ca)); out = []
    for n, cat, tax, conf, st, br, ad, lo, la, com in R:
        if not n or st in ('permanently_closed', 'temporarily_closed') or (conf or 0) < .55: continue
        k = kind(cat, tax, n)
        if k is None: continue
        n = clean(n, k, br)
        if n: out.append([(lo - p.co) * kx, (p.ca - la) * KY, k, n, br, ad, conf])
    return out
if __name__ == '__main__':
    T = 0; A = {}
    for p in PL:
        L = load(p)
        R = 2550 if p.grp == 'c' else 2250 * min(p.c / 8, 2); L = [l for l in L if max(abs(l[0]), abs(l[1])) < R]
        if L: A[p.k] = len(L); T += len(L)
    print(T, 'shops in', len(A), 'places'); print(sorted(A.items(), key=lambda t: -t[1]))
