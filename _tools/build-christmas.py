# Builds christmas-card.html from _src/christmas-card.tpl.html: inlines the Phosphor icon paths and the Supabase key from paint.html.
import re, json
s = open('paint.html', encoding='utf-8').read()
PH = json.loads(re.search(r'var PH = (\{.*?\});\n', s, re.S).group(1))
KEY = re.search(r"SB_KEY = '([^']+)'", s).group(1)
need = ['arrow-counter-clockwise','arrow-right','check','eraser','flower','minus','paint-brush','paint-bucket','paper-plane-right','pencil-simple','plus','spray-bottle','x']
t = open('_src/christmas-card.tpl.html', encoding='utf-8').read()
t = t.replace('__ICONS__', json.dumps({k: PH[k] for k in need})).replace('__SB_KEY__', KEY)
open('christmas-card.html', 'w', encoding='utf-8').write(t)
print('built', len(t))

t = open('_src/christmas-cards.tpl.html', encoding='utf-8').read()
t = t.replace('__ICONS__', json.dumps({'x': PH['x']})).replace('__SB_KEY__', KEY)
open('christmas-cards.html', 'w', encoding='utf-8').write(t)
print('built board', len(t))
