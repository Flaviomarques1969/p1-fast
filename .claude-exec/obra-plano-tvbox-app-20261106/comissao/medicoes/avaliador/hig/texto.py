import json, sys
d = json.load(open(sys.argv[1]))
out = []
def walk(n):
    if isinstance(n, dict):
        t = n.get('type')
        if t == 'text': out.append(n.get('text',''))
        elif t == 'codeVoice': out.append(n.get('code',''))
        elif t == 'heading': out.append('\n## ' + n.get('text','') + '\n')
        elif t == 'table':
            for row in n.get('rows', []):
                cells = []
                for c in row:
                    buf = []
                    def w2(x):
                        if isinstance(x, dict):
                            if x.get('type') == 'text': buf.append(x.get('text',''))
                            for v in x.values(): w2(v)
                        elif isinstance(x, list):
                            for v in x: w2(v)
                    w2(c); cells.append(''.join(buf))
                out.append('\n| ' + ' | '.join(cells) + ' |')
            out.append('\n'); return
        for k, v in n.items():
            if k in ('references',): continue
            walk(v)
        if t == 'paragraph': out.append('\n')
    elif isinstance(n, list):
        for v in n: walk(v)
walk(d.get('primaryContentSections', d))
print(''.join(out))
