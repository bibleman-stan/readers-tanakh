"""Read the plain feature files of a Text-Fabric dataset (standard library only)."""
from pathlib import Path


def nodes(spec):
    out = []
    for part in spec.split(","):
        a, _, b = part.partition("-")
        out.extend(range(int(a), int(b or a) + 1))
    return out


def body(path):
    """The data lines after the metadata, which ends at the first empty line."""
    lines = Path(path).read_text(encoding="utf-8").split("\n")
    start = lines.index("") + 1
    if lines[-1] == "":
        lines.pop()
    return lines[start:]


def node_feature(path):
    """{node: value}. A line without a node number belongs to the node after the last one."""
    out, node = {}, 0
    for line in body(path):
        spec, tab, value = line.partition("\t")
        if tab:
            here = nodes(spec)
        else:
            here, value = [node + 1], line
        for n in here:
            out[n] = value
        node = here[-1]
    return out


def edge_feature(path):
    """{node: [nodes]}, for edges without values (oslots, mother)."""
    out, node = {}, 0
    for line in body(path):
        spec, tab, target = line.partition("\t")
        if tab:
            here = nodes(spec)
        else:
            here, target = [node + 1], line
        for n in here:
            out[n] = nodes(target)
        node = here[-1]
    return out
