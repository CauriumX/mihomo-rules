"""Convert native Mihomo text or classical domain pairs to MRS text."""
import sys


def normalize(line):
    line = line.strip()
    if not line or line.startswith('#'):
        return ''
    kind, sep, value = line.partition(',')
    if not sep:
        return line
    value = value.strip()
    kind = kind.strip().upper()
    if kind not in ('DOMAIN', 'DOMAIN-SUFFIX') or not value or ',' in value:
        raise ValueError('Expected DOMAIN or DOMAIN-SUFFIX with a single value')
    return ('+.' if kind == 'DOMAIN-SUFFIX' else '') + value


def merged(source, additions):
    base = {normalize(line) for line in source} - {''}
    if not base:
        raise ValueError('Local overrides require a nonempty upstream set')
    for line in additions:
        if line.strip() and not line.strip().startswith(('#', 'DOMAIN,', 'DOMAIN-SUFFIX,')):
            raise ValueError('Expected an explicit domain rule in overrides')
        item = normalize(line)
        if item:
            base.add(item)
    return sorted(base)


if __name__ == '__main__':
    if len(sys.argv) == 2:
        with open(sys.argv[1], encoding='utf-8') as local:
            for item in merged(sys.stdin, local):
                print(item)
    else:
        for raw in sys.stdin:
            item = normalize(raw)
            if item:
                print(item)
