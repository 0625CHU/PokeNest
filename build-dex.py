"""Generate the offline dex from a local copy of PokeAPI data/v2/csv."""
import csv, json, sys
from pathlib import Path
from collections import defaultdict

def rows(table):
    with (Path(sys.argv[1]) / (table + '.csv')).open(encoding='utf-8-sig') as f:
        yield from csv.DictReader(f)

def chinese(table):
    return {int(next(iter(r.values()))): r for r in rows(table) if r['local_language_id']=='12'}

species = chinese('pokemon_species_names')
types = chinese('type_names')
abilities = chinese('ability_names')
names = chinese('move_names')
moves = {int(r['id']):r for r in rows('moves')}
base = {int(r['species_id']):r for r in rows('pokemon') if r['is_default']=='1'}
attrs = defaultdict(list)
traits = defaultdict(list)
for r in rows('pokemon_types'):
    attrs[int(r['pokemon_id'])].append(int(r['type_id']))
for r in rows('pokemon_abilities'):
    if r['is_hidden']=='0':
        traits[int(r['pokemon_id'])].append(int(r['ability_id']))

# Prefer level-up moves from the most recent available version group.
learn = defaultdict(dict)
for r in rows('pokemon_moves'):
    pid, mid = int(r['pokemon_id']), int(r['move_id'])
    if pid>1025 or mid not in names or r['pokemon_move_method_id']!='1':
        continue
    m = moves[mid]
    rank = (int(r['version_group_id']), int(m['type_id']) in attrs[pid], int(r['level']))
    learn[pid][mid] = max(rank, learn[pid].get(mid, ()))

stats = defaultdict(dict)
for r in rows('pokemon_stats'):
    stats[int(r['pokemon_id'])][int(r['stat_id'])] = int(r['base_stat'])

from move_notes import describe_move
meta = {r['move_id']:r for r in rows('move_meta')}
changes = defaultdict(list)
for r in rows('move_meta_stat_changes'):
    changes[r['move_id']].append((int(r['stat_id']),int(r['change'])))
details = {}
dex = []
for row in rows('pokemon_species'):
    i = int(row['id'])
    if i>1025: continue
    p = base[i]
    pid = int(p['id'])
    s = species[i]
    skills = []
    for mid in sorted(learn[pid],key=learn[pid].get,reverse=True)[:3]:
        m = moves[mid]
        details[names[mid]['name']] = describe_move(m,meta,changes,names[mid]['name'])
        skills.append([names[mid]['name'],types[int(m['type_id'])]['name'],
                       ['','变化','物理','特殊'][int(m['damage_class_id'])],m['power']])
    assert skills and attrs[pid] and traits[pid] and s['name'], i
    dex.append(dict(id=i,name=s['name'],gen=int(row['generation_id']),kind=s['genus'],stats=[stats[pid][n] for n in range(1,7)],
                    type=' / '.join(types[t]['name'] for t in attrs[pid]),
                    height=int(p['height'])/10,weight=int(p['weight'])/10,
                    ability=' / '.join(abilities[a]['name'] for a in traits[pid]),moves=skills))
assert [p['id'] for p in dex]==list(range(1,1026))
chart = {types[i]["name"]:{} for i in range(1,19)}
for row in rows("type_efficacy"):
    i,j = int(row["damage_type_id"]),int(row["target_type_id"])
    if i<=18 and j<=18:
        chart[types[i]["name"]][types[j]["name"]] = int(row["damage_factor"])/100
assert all(len(v)==18 for v in chart.values())
Path(__file__).with_name('dex-data.js').write_text(
    '// Generated from PokeAPI CSV by build-dex.py\nconst nationalDex = [\n' +
    ',\n'.join(json.dumps(p, ensure_ascii=False,separators=(',',':')) for p in dex)+'\n];\nconst moveDetails = ' + json.dumps(details,ensure_ascii=False,separators=(',',':')) + ';\nconst typeChart = ' + json.dumps(chart,ensure_ascii=False) + ';\n',encoding='utf8')
