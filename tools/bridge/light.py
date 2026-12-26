"""Colours, lamps and views of the bridge, for `make.py bridge`."""
PIC = {"zhao", "slab", "carved", "porcelain", "tabletop", "redboard", "i_board"}
LOOK = {**{n: ("#ffffff", .75, 0) for n in PIC}, "porcelain": ("#ffffff", .25, 0), "tabletop": ("#ffffff", .5, 0), "pale": ("#cfc8b8", .7, 0), "lacquer": ("#a3221f", .35, 0), "rope": ("#c39a62", .95, 0), "line": ("#4a4038", .9, 0), "lantern": ("#d8342a", .6, 0), "timber": ("#8d6a49", .85, 0), "i_beam": ("#b28a63", .8, 0), "brass": ("#d8a648", .3, .7), "lampglass2": ("#ffe9bd", .3, 0), "vinyl": ("#b5282c", .35, 0), "gravel": ("#d9cbb0", 1, 0)}
SUN = (-42, 33, 48)
def lamps(lamp, _):
    for x in (118.5, 123, 127.5): lamp(HOME, 60, x, 4.1, 3.5, .8, None, (1, .86, .66))
from mathutils import Matrix; HOME = {"M": Matrix(), "rot": 0}
VIEWS = [((44, 5, 12), (60, .4, 3)), ((52, 2.8, 3.5), (68, 1.2, 3.5)), ((62, 2, 14), (58, 0, 3.5)), ((70, 3.4, 3.5), (118, 2.4, 3.5)), ((108, 4, 10), (122, 2.4, 3.5)), ((117, 2.7, 3.5), (130, 2.4, 3.5)), ((133, 3.4, 9), (124, 2.6, 2)), ((42.2, 1.9, -5.2), (42.2, .6, -2)), ((40, 2.4, -.4), (47.4, .7, -3))]
