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


if __name__ == '__main__':
    for raw in sys.stdin:
        item = normalize(raw)
        if item:
            print(item)
