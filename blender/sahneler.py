"""CSM Seramik oda sahneleri (Blender 5.3, Cycles).

Her sahne üç katman üretir; tarayıcı gerçek karoyu bunların arasına yerleştirir:
  sahne/<ad>-on.webp      eşyalar (karolanan duvar ve zemin saydam)
  sahne/<ad>-isik.webp    duvara ve zemine düşen ışık ve gölge (çarpma katmanı)
  sahne/<ad>-parlak.webp  sırlı yüzeyin yansıması (ekran katmanı)

Duvar ve zemin aynı sahnede ayrı ayrı karolanır. Sonu -zemin olan sahnelerde kamera yere
bakar. Kamera eğilmez, yalnız kaydırılır: karo.js bu yüzden zemini tek formülle
perspektife oturtur. AYAR değişirse karo.js içindeki SC de değişmeli.

Sahneler: banyo salon mutfak bar bar-arka ebat, banyo-zemin salon-zemin teras-zemin
balkon-zemin mutfak-zemin bar-zemin

Kullanım: python blender/sahneler.py banyo [ölçek=1.0] [örnek=160] [çıktı=sahne]
Yakın planlar (<ad>-d1.webp ...): python blender/sahneler.py banyo 0.85 72 sahne detay
"""
import bpy, math, sys, os, random, tempfile, json
import numpy as np
from mathutils import Vector
from PIL import Image

AD = sys.argv[1]
ZEM = AD.endswith('-zemin')
OLCEK = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
ORNEK = int(sys.argv[3]) if len(sys.argv) > 3 else 160
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = sys.argv[4] if len(sys.argv) > 4 else os.path.join(KOK, 'sahne')
TMP = tempfile.mkdtemp()
R = random.Random(7)

# Geniş açı şablonu: bütün mekânlar köşeden köşeye, yan duvarları ve tavanıyla görünür.
# en: karo düzleminde görüntü eni (m), alt: görüntünün alt kenarı (m), ic: odanın yarı eni, tavan: yüksekliği (açık havada yok)
AYAR = {
    'banyo': dict(en=8.8, alt=-1.9, px=(1920, 1080), uzak=7.4, goz=1.45, ic=3.45, tavan=2.7),
    'banyo-zemin': dict(en=9.2, alt=-2.3, px=(1920, 1080), uzak=7.4, goz=1.6, ic=3.45, tavan=2.7),
    'salon': dict(en=8.8, alt=-1.9, px=(1920, 1080), uzak=7.4, goz=1.45, ic=3.45, tavan=2.7),
    'salon-zemin': dict(en=9.2, alt=-2.3, px=(1920, 1080), uzak=7.4, goz=1.6, ic=3.45, tavan=2.7),
    'mutfak': dict(en=7.4, alt=-1.2, px=(1920, 1080), uzak=6.8, goz=1.45, ic=3.1, tavan=2.7),
    'mutfak-zemin': dict(en=8.6, alt=-2.05, px=(1920, 1080), uzak=7.2, goz=1.6, ic=3.1, tavan=2.7),
    'bar': dict(en=8.6, alt=-1.75, px=(1920, 1080), uzak=7.4, goz=1.5, ic=3.5, tavan=2.9),
    'bar-zemin': dict(en=9.2, alt=-2.3, px=(1920, 1080), uzak=7.4, goz=1.65, ic=3.5, tavan=2.9),
    'bar-arka': dict(en=5.6, alt=.12, px=(1920, 1080), uzak=5.6, goz=1.5, ic=2.45, tavan=2.9),
    'teras-zemin': dict(en=8.8, alt=-2.4, px=(1920, 1080), uzak=7.4, goz=1.65),
    'balkon-zemin': dict(en=7.6, alt=-2.0, px=(1920, 1080), uzak=6.6, goz=1.6),
    'ebat': dict(en=6.6, alt=-.3, px=(1980, 780), uzak=8.0, goz=1.2),
}
# yakın plan eşya çizimleri: kadrajın ortası, görüntünün oranı olarak (karo.js SC detay ile aynı)
YAKIN = 2.2
DETAY = {
    'banyo': ((.3, .42), (.53, .55), (.72, .42)),
    'banyo-zemin': ((.3, .4), (.53, .5), (.72, .4)),
    'salon': ((.35, .45), (.7, .55)),
    'salon-zemin': ((.3, .42), (.47, .5), (.7, .47)),
    'mutfak': ((.36, .5), (.63, .5)),
    'mutfak-zemin': ((.38, .45), (.62, .45)),
    'bar': ((.64, .4), (.36, .4)),
    'bar-zemin': ((.38, .5), (.64, .4)),
    'bar-arka': ((.5, .3), (.3, .6), (.7, .6)),
    'teras-zemin': ((.35, .45), (.62, .45)),
    'balkon-zemin': ((.4, .45), (.64, .45)),
}
A = AYAR[AD]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


# ---------- malzemeler ----------
def rgb(h):
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)


def yeni(ad):
    m = bpy.data.materials.new(ad)
    if not m.node_tree: m.use_nodes = True
    n = m.node_tree.nodes
    b = next((x for x in n if x.type == 'BSDF_PRINCIPLED'), None)
    if b is None:
        n.clear(); b = n.new('ShaderNodeBsdfPrincipled'); o = n.new('ShaderNodeOutputMaterial')
        m.node_tree.links.new(b.outputs[0], o.inputs[0])
    return m, m.node_tree, b


def mat(ad, renk, puruz=.4, metal=0, sir=0, gecir=0, kadife=0, parla=0, bump=None):
    m, t, b = yeni(ad)
    b.inputs['Base Color'].default_value = rgb(renk)
    b.inputs['Roughness'].default_value = puruz
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = sir
    b.inputs['Coat Roughness'].default_value = .06
    b.inputs['Transmission Weight'].default_value = gecir
    b.inputs['Sheen Weight'].default_value = kadife
    if parla:
        b.inputs['Emission Color'].default_value = rgb(renk); b.inputs['Emission Strength'].default_value = parla
    if bump:
        olc, guc, mes = bump
        k = t.nodes.new('ShaderNodeTexCoord'); n = t.nodes.new('ShaderNodeTexNoise'); u = t.nodes.new('ShaderNodeBump')
        n.inputs['Scale'].default_value = olc; n.inputs['Detail'].default_value = 5
        u.inputs['Strength'].default_value = guc; u.inputs['Distance'].default_value = mes
        t.links.new(k.outputs['Object'], n.inputs['Vector']); t.links.new(n.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
    return m


def ahsap(ad, koyu, acik, eksen=0, olc=9, puruz=.42):
    m, t, b = yeni(ad); N, L = t.nodes, t.links
    k = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
    s = [olc, olc, olc]; s[eksen] = olc * .07; mp.inputs['Scale'].default_value = s
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = .9
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7
    r.color_ramp.elements[0].color = rgb(koyu); r.color_ramp.elements[1].color = rgb(acik)
    u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .18; u.inputs['Distance'].default_value = .002
    L.new(k.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], n.inputs['Vector']); L.new(n.outputs[0], r.inputs[0])
    L.new(r.outputs[0], b.inputs['Base Color']); L.new(n.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = puruz
    return m


def yaprak_mat(ad, a, c):
    m, t, b = yeni(ad); N, L = t.nodes, t.links
    o = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = rgb(a); r.color_ramp.elements[1].color = rgb(c)
    L.new(o.outputs['Random'], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .38; b.inputs['Subsurface Weight'].default_value = .12
    b.inputs['Subsurface Radius'].default_value = (.02, .03, .01)
    return m


BEYAZ = mat('porselen', '#f4f3ef', .16, sir=.6)
PIRINC = mat('pirinc', '#c8994a', .22, 1)
KROM = mat('krom', '#d9dcdf', .1, 1)
CELIK = mat('celik', '#c4c8cc', .27, 1)
SIYAH = mat('siyah', '#17191c', .38)
KOBALT = mat('kobalt', '#1d46a8', .34, sir=.25)
MERCAN = mat('mercan', '#e2492c', .2, sir=.6)
TURKUAZ = mat('turkuaz', '#1f9fae', .18, sir=.6)
KREM = mat('krem', '#ece4d2', .3, sir=.3)
KUVARS = mat('kuvars', '#eceae5', .2, sir=.2)
SIVA = mat('siva', '#efece6', .85, bump=(14, .12, .004))
CEVIZ = ahsap('ceviz', '#5b3318', '#a56a3a')
MESE = ahsap('mese', '#a9794a', '#d6ab78')
MESED = ahsap('mesed', '#a9794a', '#d6ab78', eksen=2)
YESIL = yaprak_mat('yaprak', '#1d4a33', '#4d8a55')
CAM = mat('cam', '#f2fbff', .02, gecir=1)
YCAM = mat('ycam', '#2c6b45', .04, gecir=.9)
KCAM = mat('kcam', '#7a3b12', .04, gecir=.85)
HAVLU = mat('havlu', '#e4573b', .95, kadife=.6, bump=(420, .9, .004))
HAVLUB = mat('havlub', '#f1ece2', .95, kadife=.5, bump=(420, .9, .004))
LIMON = mat('limon', '#f0b41f', .42, bump=(160, .25, .002))
TOPRAK = mat('toprak', '#3a2618', .95, bump=(60, .8, .01))
ZEMIN = mat('zemin', '#e6e0d4', .36, bump=(5, .05, .004))
DERZ = mat('derz', '#8f897e', .9)


# ---------- geometri ----------
def ekle(ad, v, f, m, yumusak=True):
    me = bpy.data.meshes.new(ad); me.from_pydata([tuple(p) for p in v], [], f); me.update()
    if yumusak: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.materials.append(m); o = bpy.data.objects.new(ad, me); sc.collection.objects.link(o)
    return o


def kopya(o, yer, don=0, buyuk=1):
    c = o.copy(); sc.collection.objects.link(c); c.location = yer; c.rotation_euler.z = don; c.scale = (buyuk,) * 3; return c


def kutu(b, yer, m, pah=.004, don=(0, 0, 0)):
    x, y, z = (q / 2 for q in b)
    v = [(i, j, k) for i in (-x, x) for j in (-y, y) for k in (-z, z)]
    o = ekle('kutu', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    o.location = yer; o.rotation_euler = don
    if pah:
        k = o.modifiers.new('pah', 'BEVEL'); k.width = pah; k.segments = 4; k.harden_normals = True
    else: o.data.polygons.foreach_set('use_smooth', [False] * 6)
    return o


def torna(pr, yer, m, n=64, don=(0, 0, 0)):
    """Profil (yarıçap, yükseklik) z ekseni etrafında döndürülür."""
    v, f = [], []
    for r, z in pr:
        for i in range(n): a = 2 * math.pi * i / n; v.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(pr) - 1):
        for i in range(n): k = (i + 1) % n; f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    if pr[0][0] > 1e-4: f.append(tuple(reversed(range(n))))
    if pr[-1][0] > 1e-4: f.append(tuple(range((len(pr) - 1) * n, len(pr) * n)))
    o = ekle('torna', v, f, m); o.location = yer; o.rotation_euler = don
    e = o.modifiers.new('kenar', 'EDGE_SPLIT'); e.split_angle = math.radians(48)
    return o


def yumusat(p, n=8):
    """Catmull-Rom ile noktaların arasını doldurur."""
    p = [Vector(q) for q in p]; q = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for i in range(1, len(q) - 2):
        for k in range(n):
            t = k / n; a, b, c, d = q[i - 1:i + 3]
            o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [p[-1]]


def boru(p, r, m, yumus=True, kapali=False):
    if yumus: p = yumusat(p)
    c = bpy.data.curves.new('boru', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(p) - 1); s.use_cyclic_u = kapali
    for i, q in enumerate(p): s.points[i].co = (*q, 1)
    s.use_smooth = True; c.materials.append(m); o = bpy.data.objects.new('boru', c); sc.collection.objects.link(o); return o


def bitki(yer, boy, n=18, tohum=1, en=.055, sark=1.0):
    r = random.Random(tohum)
    for i in range(n):
        ic = i / n; az = i * 2.39996 + r.uniform(-.25, .25); L = boy * (.62 + .45 * ic) * r.uniform(.85, 1.1)
        egim = (.12 + 1.0 * (1 - ic)) * r.uniform(.85, 1.1); v, f = [], []; S = 14; x = z = 0; a = egim * .45
        for s in range(S + 1):
            t = s / S; w = en * boy / .6 * (math.sin(math.pi * min(1, t * .82 + .16)) ** .75) * (1 - t ** 5) + .0006
            nx, nz = -math.cos(a), math.sin(a)
            for k, d in ((-1, .30), (-.5, .1), (0, 0), (.5, .1), (1, .30)): v.append((x + nx * d * w, k * w, z + nz * d * w))
            x += math.sin(a) * L / S; z += math.cos(a) * L / S; a += (egim * 1.35 * sark * (.35 + t)) / S * 1.5
        for s in range(S):
            for k in range(4): b = s * 5 + k; f.append((b, b + 1, b + 6, b + 5))
        o = ekle('yaprak', v, f, YESIL); o.location = yer; o.rotation_euler.z = az
        o.modifiers.new('k', 'SOLIDIFY').thickness = .0016; o.modifiers.new('s', 'SUBSURF').render_levels = 1


def okaliptus(yer, boy, tohum=1, n=5):
    r = random.Random(tohum)
    for i in range(n):
        az = i * 2 * math.pi / n + r.uniform(-.4, .4); y = r.uniform(.15, .42); p = []
        for s in range(7): t = s / 6; d = y * boy * t ** 1.6; p.append(Vector((yer[0] + math.cos(az) * d, yer[1] + math.sin(az) * d, yer[2] + boy * t * (1 - .12 * t))))
        q = yumusat(p, 4); boru(q, .0022, CEVIZ, False)
        for j in range(6, len(q) - 1, 1):
            for yon in (-1, 1):
                w = .019 * r.uniform(.8, 1.25) * (1.15 - .5 * j / len(q)); m = 14
                v = [(0, 0, 0)] + [(w * (1 + math.cos(2 * math.pi * k / m)) * 1.05, w * .92 * math.sin(2 * math.pi * k / m), .12 * w * math.cos(4 * math.pi * k / m)) for k in range(m)]
                o = ekle('yap', v, [(0, k + 1, (k + 1) % m + 1) for k in range(m)], YESIL); o.location = q[j]
                o.rotation_euler = (r.uniform(-.5, .5), r.uniform(-.9, .1), az + yon * 1.35 + r.uniform(-.4, .4))


def saksi(yer, r, h, m, ayak=False):
    torna([(r * .7, 0), (r * .74, .004), (r * .97, h * .93), (r, h), (r * .95, h), (r * .9, h * .86)], yer, m)
    torna([(0, h * .87), (r * .9, h * .87)], yer, TOPRAK)


def fincan(m, r=.04, tabak=False):
    o = torna([(0, 0), (r * .55, 0), (r * .62, .003), (r * .9, r * .75), (r, r * 1.45), (r * .95, r * 1.45), (r * .84, r * .75), (r * .5, r * .16), (0, r * .14)], (0, 0, 0), m, 48)
    k = boru([(r * .9, 0, r * 1.2), (r * 1.4, 0, r * 1.22), (r * 1.55, 0, r * .85), (r * 1.25, 0, r * .5), (r * .8, 0, r * .5)], r * .1, m)
    parca = [o, k]
    if tabak: parca.append(torna([(0, -.006), (r * .9, -.006), (r * 1.7, .004), (r * 1.7, .006), (r * .9, -.002), (0, -.002)], (0, 0, 0), m, 48))
    return parca


def koy(parca, yer, don=0, buyuk=1):
    for o in parca: kopya(o, yer, don, buyuk)


def sakla(parca):
    for o in parca: o.location.z -= 50


def sise(m, h=.27, r=.033):
    return [torna([(0, 0), (r * .94, 0), (r, .006), (r, h * .56), (r * .82, h * .66), (r * .36, h * .77), (r * .33, h * .95), (r * .42, h * .955), (r * .42, h), (r * .28, h)], (0, 0, 0), m, 40)]


def kavanoz(m, h=.15, r=.045):
    return [torna([(0, 0), (r * .96, 0), (r, .005), (r, h * .97), (r * .97, h), (0, h)], (0, 0, 0), m, 48), torna([(0, h), (r * 1.05, h), (r * 1.05, h + .014), (0, h + .014)], (0, 0, 0), CEVIZ, 48),
            torna([(0, h + .014), (.008, h + .014), (.012, h + .024), (.008, h + .032), (0, h + .034)], (0, 0, 0), CEVIZ, 24)]


def tabure(yer, h=.45, r=.16, don=0, ust=CEVIZ, ayak=None):
    ayak = ayak or ust
    torna([(0, h - .034), (r * .9, h - .034), (r, h - .022), (r, h - .008), (r * .96, h), (0, h - .003)], yer, ust)
    for i in range(3 if ayak is ust else 4):
        a = don + i * 2 * math.pi / (3 if ayak is ust else 4); c, s = math.cos(a), math.sin(a)
        boru([(yer[0] + c * r * .55, yer[1] + s * r * .55, yer[2] + h - .03), (yer[0] + c * r * 1.05, yer[1] + s * r * 1.05, yer[2])], .0145 if ayak is ust else .0095, ayak, False)


def seramik_zemin(m, a=.6, g=.004, x0=-4.2, nx=14, ny=7, z=0):
    if AD != 'ebat': return  # öteki sahnelerde zemini tarayıcı karolar
    kutu((9, 5, .02), (0, -2.4, z - .014), DERZ, 0); o = None
    for i in range(nx):
        for j in range(ny):
            y = (x0 + (i + .5) * a, -(j + .5) * a, z - .005)
            if o is None: o = kutu((a - g, a - g, .01), y, m, .0015)
            else: kopya(o, y)


# ---------- ortak ışık, kamera, duvar ----------
def gizle(o, **k):
    for a, v in k.items(): setattr(o, 'visible_' + a, v)


def dunya(renk, guc):
    w = bpy.data.worlds.new('d'); sc.world = w
    if not w.node_tree: w.use_nodes = True
    b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = rgb(renk); b.inputs[1].default_value = guc
    w.cycles.sampling_method = 'NONE'  # dolgu ışığı pencere maskesine takılmasın


def gunes(guc, hedef, yon=(.62, .8, -.62), pencere=True, renk='#ffe9cc'):
    d = Vector(yon).normalized(); l = bpy.data.lights.new('gunes', 'SUN'); l.energy = guc; l.angle = math.radians(.9); l.color = rgb(renk)[:3]
    o = bpy.data.objects.new('gunes', l); sc.collection.objects.link(o); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if not pencere: return
    m = Vector(hedef) - d * 3.1; u = d.cross(Vector((0, 0, 1))).normalized(); w = u.cross(d).normalized(); v, f = [], []

    def lev(a, b, c, e):  # pencere düzleminde (sağ, yukarı) dikdörtgen
        i = len(v); v.extend(m + u * p + w * q for p, q in ((a, c), (b, c), (b, e), (a, e))); f.append((i, i + 1, i + 2, i + 3))
    H, V = 1.05, 1.0
    lev(-7, -H, -6, 6); lev(H, 7, -6, 6); lev(-H, H, V, 6); lev(-H, H, -6, -V)
    for a in (-H / 3, H / 3): lev(a - .024, a + .024, -V, V)
    lev(-H, H, -.024, .024); r = random.Random(3)
    for i in range(34):  # dışarıdaki dalların gölgesi
        a = r.uniform(.05, H); q = r.uniform(-.1, V); t = r.uniform(0, 3.1); L = r.uniform(.07, .15); c, s = math.cos(t), math.sin(t); i0 = len(v)
        for p, k in ((-1, 0), (0, .28), (1, 0), (0, -.28)): v.append(m - d * .7 + u * (a + (p * c - k * s) * L) + w * (q + (p * s + k * c) * L))
        f.append((i0, i0 + 1, i0 + 2, i0 + 3))
    g = ekle('pencere', v, f, SIYAH, False); gizle(g, camera=False, diffuse=False, glossy=False, transmission=False)


def alan(yer, hedef, b, guc, renk='#ffffff', kamera=False):
    l = bpy.data.lights.new('alan', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = b; l.energy = guc; l.color = rgb(renk)[:3]
    o = bpy.data.objects.new('alan', l); sc.collection.objects.link(o); o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = kamera; return o


def oda_yansimasi():
    """Aynada ve sırda görünen karşı duvar ile pencere; ışığı etkilemez."""
    g = mat('karsi', '#cfc9bf', .9, parla=.42); p = mat('camlar', '#eef6ff', .9, parla=5.5); q = []
    q.append(kutu((14, .1, 8), (0, -7.5, 2), g, 0))
    for i in range(3):
        for j in range(2): q.append(kutu((.55, .05, .8), (-3.1 + i * .62, -7.35, 1.35 + j * .88), p, 0))
    for o in q: gizle(o, camera=False, diffuse=False, shadow=False)


kam = bpy.data.cameras.new('k'); ko = bpy.data.objects.new('k', kam); sc.collection.objects.link(ko); sc.camera = ko
ko.location = (0, -A['uzak'], A['goz']); ko.rotation_euler = (math.pi / 2, 0, 0)
kam.sensor_width = 36; kam.lens = 36 * A['uzak'] / A['en']; BOY = A['en'] * A['px'][1] / A['px'][0]
kam.shift_y = (A['alt'] + BOY / 2 - A['goz']) / A['en']


def duvar(z0, z1, var=True):
    """Karolanacak yüzeyler: duvar ve kadraja giriyorsa zemin."""
    e = A['en'] * .75; q = []
    if var: q.append(ekle('DUVAR', [(-e, 0, z0), (e, 0, z0), (e, 0, z1), (-e, 0, z1)], [(0, 1, 2, 3)], SIVA, False))
    if A['alt'] < 0 and AD != 'ebat': q.append(ekle('ZEMIN', [(-6, 0, 0), (-6, -7, 0), (6, -7, 0), (6, 0, 0)], [(0, 1, 2, 3)], SIVA, False))
    return q


def oda(sag=None):
    """Yan duvarlar, tavan, soldaki pencere. Yalnız kameraya görünür; karolanan yüzeylerin ışığını değiştirmez."""
    w, h, ar, on = A['ic'], A['tavan'], (1.62 if AD in ('bar', 'bar-zemin') else .01), -A['uzak'] - .5; q = []
    m = mat('yanduvar', '#e6e1d7', .9); t = mat('tavan', '#f6f4ef', .95, parla=.12); b = mat('supurge', '#f3f1ec', .6)
    for k in (-1, 1): q.append(ekle('yan', [(k * w, ar, 0), (k * w, on, 0), (k * w, on, h), (k * w, ar, h)], [(0, 1, 2, 3)], m, False)); q.append(kutu((.016, ar - on, .09), (k * (w - .008), (ar + on) / 2, .045), b, .002))
    q.append(ekle('tavan', [(-w, ar, h), (w, ar, h), (w, on, h), (-w, on, h)], [(0, 1, 2, 3)], t, False))
    # pencere: gün ışığı soldan geldiği için sol duvarda
    y0, y1, z0, z1 = -2.45, -1.05, .62, 2.25; x = -w + .01; cam = mat('gunisigi', '#dcecfb', 1, parla=1.05); ce = mat('cerceve', '#fbfaf7', .5)
    q.append(kutu((.01, y1 - y0, z1 - z0), (x, (y0 + y1) / 2, (z0 + z1) / 2), cam, 0))
    for y in (y0, (y0 + y1) / 2, y1): q.append(kutu((.05, .05, z1 - z0 + .05), (x + .015, y, (z0 + z1) / 2), ce, .003))
    for z in (z0, z0 + (z1 - z0) * .68, z1): q.append(kutu((.05, y1 - y0, .05), (x + .015, (y0 + y1) / 2, z), ce, .003))
    q.append(kutu((.16, y1 - y0 + .16, .035), (x + .07, (y0 + y1) / 2, z0 - .03), ce, .004))
    if sag == 'tablo':
        for i, r in enumerate(('#c9573a', '#1c7f8c')):
            y = -1.15 - i * .82; q.append(kutu((.03, .62, .84), (w - .015, y, 1.5), MESE, .003)); q.append(kutu((.008, .56, .78), (w - .033, y, 1.5), KREM, 0)); q.append(kutu((.008, .30, .44), (w - .038, y, 1.5), mat('resim%d' % i, r, .8), .0))
    if sag == 'kapi':
        K = mat('ickapi', '#f4f1ea', .5); q.append(kutu((.05, 1.0, 2.14), (w - .02, -1.9, 1.07), ce, .004)); q.append(kutu((.03, .84, 2.04), (w - .045, -1.9, 1.02), K, .003))
        for z, e in ((1.45, .86), (.55, .62)): q.append(kutu((.012, .60, e), (w - .062, -1.9, z), K, .006))
        q.append(boru([(w - .06, -1.56, 1.02), (w - .11, -1.56, 1.02), (w - .11, -1.68, 1.02)], .009, PIRINC, False))
    if sag == 'tahta': q.append(kutu((.03, 1.5, 1.0), (w - .015, -1.6, 1.62), SIYAH, .004)); q += [kutu((.006, .5 + .12 * (i % 3), .03), (w - .033, -1.45, 1.95 - i * .13), KREM, 0) for i in range(5)]
    for o in q: gizle(o, diffuse=False, glossy=False, shadow=False, transmission=False)


def delikli(x0, x1, z0, z1, y, delik=None):
    """Karolanan, duvardan önde veya arkada duran yüz; delik: ocak ağzı gibi boşluk (x0, x1, z0, z1)."""
    k = lambda a, b, c, e: ekle('YUZ', [(a, y, c), (b, y, c), (b, y, e), (a, y, e)], [(0, 1, 2, 3)], SIVA, False)
    if not delik: return [k(x0, x1, z0, z1)]
    a, b, c, e = delik; return [k(x0, a, z0, z1), k(b, x1, z0, z1), k(a, b, z0, c), k(a, b, e, z1)]


def govde(x0, x1, z1, der, delik):
    """Duvardan der kadar öne çıkan gövde: önü karolanır, yanları sıvalı, ağzı koyu."""
    global D
    D += delikli(x0, x1, 0, z1, -der, delik); a, b, c, e = delik; ic = mat('agiz', '#2a2623', .9); h = z1 / 2; y = -der / 2 + .002
    for x in (x0 + .01, x1 - .01): kutu((.02, der - .006, z1), (x, y, h), SIVA, 0)
    for o, p in (((b - a, .02, e - c), ((a + b) / 2, -.03, (c + e) / 2)), ((b - a, der - .04, .02), ((a + b) / 2, y, c - .01)), ((b - a, der - .04, .02), ((a + b) / 2, y, e + .01)), ((.02, der - .04, e - c), (a - .01, y, (c + e) / 2)), ((.02, der - .04, e - c), (b + .01, y, (c + e) / 2))): kutu(o, p, ic, 0)
    boru([(a, -der, c), (b, -der, c), (b, -der, e), (a, -der, e)], .009, SIYAH, False, True)


def odun(x, y, z, L, n, tohum=1):
    r = random.Random(tohum); k = 0
    for sira in range(9):
        for i in range(n - sira % 2):
            if k >= n * 2 - 1: return
            k += 1; q = .034 * r.uniform(.85, 1.1); torna([(0, 0), (q, 0), (q, L), (0, L)], (x + (i - (n - 1 - sira % 2) / 2) * .074, y + L / 2 + r.uniform(-.01, .01), z + .036 + sira * .062), CEVIZ, 18, (math.pi / 2, 0, 0))


def havluluk(x, z):
    """Duvara asılı pirinç havluluk ve havlular."""
    for i, m in enumerate((HAVLUB, HAVLU)):
        q = z + i * .42; boru([(x - .24, -.09, q), (x + .24, -.09, q)], .010, PIRINC, False)
        for a in (-1, 1): boru([(x + a * .22, 0, q), (x + a * .22, -.09, q)], .008, PIRINC, False)
        v, f = [], []
        for j in range(41):
            t = j / 40; y, w = (-.107 - .004 * math.sin(t * 9), q + .012 - .34 * (t - .1) / .9) if t > .1 else (-.075 - .032 * t / .1, q + .012 + .004 * math.sin(math.pi * t / .1))
            for k in range(25): u = k / 24; v.append((x - .16 + .32 * u, y - .005 * math.sin(u * 17 + i) * min(1, t * 3), w))
        for j in range(40):
            for k in range(24): b = j * 25 + k; f.append((b, b + 1, b + 26, b + 25))
        o = ekle('asili', v, f, m); o.modifiers.new('k', 'SOLIDIFY').thickness = .012


CAMLAR = None


def dusakabin(x0, der, h=2.02):
    """Cam duş: iki yanda cam, önde sabit cam ve kapı. Camın kendisi modelde yok, yansımasını cam_parla çizer."""
    global CAMLAR
    x1 = x0 + 1.2; CAMLAR = (x0, x1, der, h); K = mat('camkenar', '#8fc4b4', .15); kp = x0 + .42
    for x in (kp, kp + .012): kutu((.004, .009, h), (x, -der, h / 2 + .015), K, 0)
    for b, p in [q for x in (x0, x1) for q in (((.022, .022, h + .02), (x, -.012, h / 2 + .01)), ((.022, .022, h + .02), (x, -der, h / 2 + .01)), ((.022, der, .022), (x, -der / 2, h + .02)), ((.026, der, .016), (x, -der / 2, .008)))] + [((x1 - x0, .022, .022), ((x0 + x1) / 2, -der, h + .02)), ((x1 - x0, .026, .016), ((x0 + x1) / 2, -der, .008))]: kutu(b, p, PIRINC, .002)
    k = kp + .07; boru([(k, -der - .045, .88), (k, -der - .045, 1.22)], .010, PIRINC, False)
    for z in (.92, 1.18): boru([(k, -der, z), (k, -der - .045, z)], .007, PIRINC, False)
    # tepe duşu, batarya, el duşu
    u = x0 + .55; boru([(u, -.05, 1.06), (u, -.05, 2.08)], .0105, PIRINC, False); boru([(u, -.05, 2.08), (u, -.07, 2.12), (u, -.12, 2.13), (u, -.40, 2.13)], .0105, PIRINC); boru([(u, -.40, 2.13), (u, -.40, 2.07)], .0105, PIRINC, False)
    torna([(0, 0), (.13, 0), (.133, .004), (.13, .010), (.02, .016), (0, .016)], (u, -.40, 2.055), PIRINC, 72)
    boru([(u - .12, -.05, 1.06), (u + .12, -.05, 1.06)], .019, PIRINC, False)
    for a in (-1, 1): torna([(0, -.02), (.025, -.02), (.025, .02), (0, .02)], (u + a * .135, -.05, 1.06), PIRINC, 32, (0, math.pi / 2, 0)); boru([(u + a * .07, 0, 1.06), (u + a * .07, -.05, 1.06)], .012, PIRINC, False)
    boru([(u, 0, 1.75), (u, -.05, 1.75)], .009, PIRINC, False); boru([(u - .012, -.06, 1.50), (u - .055, -.10, 1.60)], .011, PIRINC, False); torna([(0, 0), (.04, 0), (.036, .014), (0, .018)], (u - .062, -.112, 1.615), PIRINC, 40, (1.1, 0, -.5))
    boru([(u - .012, -.06, 1.50), (u - .05, -.07, 1.15), (u - .10, -.07, .80), (u - .15, -.07, .90), (u - .09, -.055, 1.05)], .0065, PIRINC)
    alan((x0 + .7, -1.5, 3.6), (x0 + .7, -.1, .9), (1.2, .8), 26, '#fff1de')  # duşun tavan ışığı
    # raf, süzgeç
    r = x0 + .94; kutu((.36, .11, .016), (r, -.06, 1.20), KUVARS, .003)
    for o in sise(KCAM, .2, .028): o.location = (r - .1, -.06, 1.208)
    for o in sise(YCAM, .17, .027): o.location = (r - .02, -.06, 1.208)
    for o in kavanoz(TURKUAZ, .07, .034): o.location = (r + .09, -.06, 1.208)
    kutu((.62, .06, .005), (u + .02, -.10, .003), PIRINC, .001)


# ---------- sahneler ----------
def musluk(yer, h, uz, r=.011, m=PIRINC):
    x, y, z = yer; k = uz / 2; p = [(x, y, z), (x, y, z + h - k)] + [(x, y - k + k * math.cos(a), z + h - k + k * math.sin(a)) for a in np.linspace(0, math.pi, 14)[1:]] + [(x, y - uz, z + h - k - .035)]
    boru(p, r, m, False); torna([(0, 0), (r * 2.2, 0), (r * 2.2, .012), (r * 1.3, .02), (r * 1.3, .06), (0, .06)], (x, y, z), m, 32)
    boru([(x + r, y, z + .045), (x + .062, y, z + .068)], .0052, m, False)


def banyo():
    global D
    D = duvar(-.01, 3.2); seramik_zemin(ZEMIN)
    # küvet
    cx, cy, N, E = .10, -.62, 128, 2.35
    def hal(a, b, z): return [(math.copysign(abs(math.cos(t)) ** (2 / E), math.cos(t)) * a, math.copysign(abs(math.sin(t)) ** (2 / E), math.sin(t)) * b, z) for t in (2 * math.pi * i / N for i in range(N))]
    disa = lambda z: (.61 + .235 * (z / .57) ** 1.5, .285 + .10 * (z / .57) ** 1.5)
    h = [hal(.57, .25, 0), hal(.60, .278, .006)] + [hal(*disa(z), z) for z in np.linspace(.03, .555, 14)] + [hal(.862, .402, .566), hal(.866, .406, .577), hal(.860, .400, .588), hal(.842, .382, .592), hal(.822, .362, .588), hal(.812, .352, .574)]
    h += [hal(.812 - .235 * t ** 1.6, .352 - .10 * t ** 1.6, .574 - .43 * t) for t in np.linspace(.08, 1, 10)] + [hal(.5, .19, .118), hal(.3, .1, .11)]
    v = [p for q in h for p in q]; f = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(len(h) - 1) for i in range(N)] + [tuple(range((len(h) - 1) * N, len(h) * N))]
    ekle('kuvet', v, f, BEYAZ).location = (cx, cy, 0)
    # havlu: ön kenardan sarkar
    def on(x, z): a, b = disa(min(z, .555)) if z < .56 else (.866, .406); return -b * (1 - abs(x / a) ** E) ** (1 / E)
    gx, gs = 44, 70; v = []
    for j in range(gs + 1):
        s = j / gs
        for i in range(gx + 1):
            u = i / gx; x = -.36 + .31 * u; k = .007 * math.sin(u * 19 + 1) + .004 * math.sin(u * 37 + s * 3)
            if s < .16: t = s / .16; y = on(x, .58) + .062 - .0 * t; z = .47 + .125 * t
            elif s < .24: t = (s - .16) / .08; y = on(x, .58) + .062 - .078 * t; z = .597 + .012 * math.sin(math.pi * t)
            else: t = (s - .24) / .76; z = .597 - .40 * t; y = on(x, max(z, .03)) - .013 - .012 * min(1, t * 4) - k * min(1, t * 3)
            v.append((x + .006 * math.sin(s * 9 + u), y, z + (.006 * math.sin(u * 8) if s > .98 else 0)))
    f = [(j * (gx + 1) + i, j * (gx + 1) + i + 1, (j + 1) * (gx + 1) + i + 1, (j + 1) * (gx + 1) + i) for j in range(gs) for i in range(gx)]
    o = ekle('havlu', v, f, HAVLU); o.location = (cx, cy, 0); q = o.modifiers.new('k', 'SOLIDIFY'); q.thickness = .009; o.modifiers.new('s', 'SUBSURF').render_levels = 1
    # ayaklı küvet bataryası
    bx, by = .50, -.15; boru([(bx, by, 0), (bx, by, .92)], .013, PIRINC, False); torna([(0, 0), (.045, 0), (.045, .01), (0, .012)], (bx, by, 0), PIRINC)
    boru([(bx, by, .92)] + [(bx, by - .085 + .085 * math.cos(a), .92 + .085 * math.sin(a)) for a in np.linspace(0, math.pi, 16)[1:]] + [(bx, by - .17, .86)], .013, PIRINC, False)
    boru([(bx - .1, by - .012, .76), (bx + .1, by - .012, .76)], .0115, PIRINC, False)
    for s in (-1, 1): torna([(0, -.017), (.02, -.017), (.02, .017), (0, .017)], (bx + s * .105, by - .012, .76), PIRINC, 32, (0, math.pi / 2, 0))
    boru([(bx + .06, by - .02, .75), (bx + .1, by - .1, .6), (bx + .09, by - .08, .5), (bx + .02, by - .05, .56), (bx - .02, by - .035, .7)], .006, PIRINC)
    # asma dolap, tezgâh üstü lavabo
    lx = -1.78; w = 1.06
    kutu((w, .44, .34), (lx, -.225, .60), MESED, .004)
    c = torna([(0, -.166), (.0125, -.166), (.0125, .166), (0, .166)], (lx - w / 2 + .0125, -.449, .60), MESED, 20)
    for i in range(1, int(w / .025)): kopya(c, (lx - w / 2 + .0125 + i * .0252, -.449, .60))
    kutu((w + .03, .48, .03), (lx, -.24, .785), KUVARS, .005)
    torna([(0, 0), (.115, 0), (.13, .006), (.185, .07), (.20, .135), (.196, .139), (.188, .135), (.17, .075), (.10, .022), (0, .018)], (lx, -.24, .80), BEYAZ, 96)
    musluk((lx + .27, -.12, .80), .30, .17)
    koy_sabun((lx - .36, -.2, .80))
    # yuvarlatılmış ayna
    ay = mat('ayna', '#f3f6f7', .015, 1); a, b, zc = .255, .365, 1.335; p = [(a * math.cos(t), (b - a) + a * math.sin(t)) for t in np.linspace(0, math.pi, 40)] + [(a * math.cos(t), -(b - a) + a * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 40)]
    ekle('ayna', [(lx + q[0], -.028, zc + q[1]) for q in p], [tuple(range(len(p)))], ay, False)
    boru([(lx + q[0], -.022, zc + q[1]) for q in p], .012, PIRINC, False, True)
    # duvar apliği
    for s in (-1, 1):
        x = lx + s * .42; torna([(0, 0), (.035, 0), (.035, .012), (0, .014)], (x, -.001, 1.35), PIRINC, 40, (math.pi / 2, 0, 0)); boru([(x, -.01, 1.35), (x, -.075, 1.35)], .007, PIRINC, False)
        torna([(0, -.075), (.03, -.07), (.04, -.04), (.04, .04), (.03, .07), (0, .075)], (x, -.085, 1.35), mat('opal', '#ffe8c8', .3, parla=1.5), 48)
        l = bpy.data.lights.new('aplik', 'POINT'); l.energy = 1.5; l.shadow_soft_size = .05; l.color = rgb('#ffd7a0')[:3]; k = bpy.data.objects.new('aplik', l); k.location = (x, -.16, 1.35); sc.collection.objects.link(k)
    # tabure ve üstündekiler
    tabure((-.99, -.72, 0), .47, .165, .4)
    for o in kavanoz(TURKUAZ, .07, .036): o.location = (-1.05, -.70, .47)
    for o in sise(KCAM, .19, .026): o.location = (-.94, -.67, .47)
    torna([(0, 0), (.032, 0), (.037, .01), (.037, .07), (.033, .07), (.03, .01), (0, .01)], (-.97, -.80, .47), KREM, 48)
    dusakabin(1.15, .90)
    saksi((-2.72, -.42, 0), .20, .36, MERCAN); bitki((-2.72, -.42, .31), 1.0, 22, 5, .05)
    havluluk(2.98, 1.15)
    saksi((3.08, -.50, 0), .15, .28, TURKUAZ); bitki((3.08, -.50, .23), .62, 20, 8, .055)
    kilim = kumas('kilim', '#e7dcc8'); kutu((.95, .55, .018), (.10, -1.55, .009), kilim, .004)
    oda('kapi'); dunya('#dbe8f7', .62); gunes(3.6, (-.1, -1.45, 0) if ZEM else (.2, 0, .72)); oda_yansimasi()


def koy_sabun(y):
    x, b, z = y
    torna([(0, 0), (.03, 0), (.033, .004), (.033, .11), (.028, .122), (.012, .126), (.012, .142), (0, .142)], y, KCAM, 40)
    boru([(x, b, z + .14), (x, b, z + .165), (x + .035, b - .02, z + .165)], .0045, PIRINC, False)
    torna([(0, 0), (.036, 0), (.04, .006), (.042, .085), (.038, .085), (.036, .008), (0, .008)], (x + .105, b + .02, z), KREM, 48)


def mutfak():
    global D
    D = duvar(0 if ZEM else .8, 2.9); zt = .90
    # tezgâh: eviye oyuğu için dört parça
    ex, eg, ey = .50, .56, -.33; ed = .36; kal = .04
    for x0, x1, y0, y1 in ((-3.9, ex - eg / 2, -.64, 0), (ex + eg / 2, 3.9, -.64, 0), (ex - eg / 2, ex + eg / 2, ey + ed / 2, 0), (ex - eg / 2, ex + eg / 2, -.64, ey - ed / 2)):
        kutu((x1 - x0, y1 - y0, kal), ((x0 + x1) / 2, (y0 + y1) / 2, zt - kal / 2), KUVARS, 0)
    boru([(-3.9, -.64, zt - .003), (3.9, -.64, zt - .003)], .003, KUVARS, False)
    kutu((eg, ed, .01), (ex, ey, zt - .2), CELIK, 0)
    for a, b, c in (((.006, ed, .2), ex - eg / 2, ey), ((.006, ed, .2), ex + eg / 2, ey), ((eg, .006, .2), ex, ey - ed / 2), ((eg, .006, .2), ex, ey + ed / 2)): kutu(a, (b, c, zt - .11), CELIK, 0)
    # dolaplar
    g = .62; kutu((8, .5, .9), (0, -.3, .40), mat('ic', '#0c1d4a', .6), 0)
    for i in range(-6, 6):
        x = (i + .5) * g; w = g - .006; H = .70; z = .845 - H / 2; y = -.60
        kutu((w, .012, H), (x, y, z), KOBALT, .001); c = .062
        for b, p in (((c, .012, H), (x - w / 2 + c / 2, y - .009, z)), ((c, .012, H), (x + w / 2 - c / 2, y - .009, z)), ((w - 2 * c, .012, c), (x, y - .009, z + H / 2 - c / 2)), ((w - 2 * c, .012, c), (x, y - .009, z - H / 2 + c / 2))): kutu(b, p, KOBALT, .0025)
        hz = z + H / 2 - c / 2; boru([(x - .085, y - .042, hz), (x + .085, y - .042, hz)], .0055, PIRINC, False)
        for s in (-1, 1): boru([(x + s * .068, y - .014, hz), (x + s * .068, y - .042, hz)], .0042, PIRINC, False)
    # üst dolaplar: altları 1,50 m'de, aralarında davlumbaz
    ub, uh, ud = 1.50, .78, .34
    for i in range(-6, 6):
        if i == -1: continue
        x = (i + .5) * g; w = g - .006; z = ub + uh / 2; y = -ud
        kutu((g, ud - .02, uh), (x, -(ud - .02) / 2, z), BEYAZ, 0); kutu((w, .012, uh), (x, y, z), KOBALT, .001); c = .062
        for b, p in (((c, .012, uh), (x - w / 2 + c / 2, y - .009, z)), ((c, .012, uh), (x + w / 2 - c / 2, y - .009, z)), ((w - 2 * c, .012, c), (x, y - .009, z + uh / 2 - c / 2)), ((w - 2 * c, .012, c), (x, y - .009, z - uh / 2 + c / 2))): kutu(b, p, KOBALT, .0025)
        hz = ub + c / 2; boru([(x - .085, y - .042, hz), (x + .085, y - .042, hz)], .0055, PIRINC, False)
        for s in (-1, 1): boru([(x + s * .068, y - .014, hz), (x + s * .068, y - .042, hz)], .0042, PIRINC, False)
    hx = -.5 * g; kutu((g - .03, .40, .05), (hx, -.20, 1.62), CELIK, .006); kutu((.26, .24, .9), (hx, -.12, 2.09), CELIK, .004)
    # ocak ve tencere
    kutu((.56, .48, .008), (hx, -.33, zt + .004), SIYAH, .003)
    torna([(0, 0), (.10, 0), (.108, .008), (.108, .12), (.112, .124), (.104, .124), (.10, .01), (0, .01)], (hx + .1, -.24, zt + .01), MERCAN, 80); torna([(0, .124), (.108, .124), (.10, .138), (.03, .15), (0, .152)], (hx + .1, -.24, zt + .01), MERCAN, 80); torna([(0, .15), (.018, .152), (.022, .168), (0, .174)], (hx + .1, -.24, zt + .01), PIRINC, 32)
    for s in (-1, 1): boru([(hx + .1 + s * .105, -.24, zt + .105), (hx + .1 + s * .138, -.24, zt + .108), (hx + .1 + s * .105, -.24, zt + .108)], .007, MERCAN)
    # kesme tahtaları
    for b, x, m, d in (((.27, .022, .42), -1.08, CEVIZ, .11), ((.19, .02, .30), -.90, MESE, .17)): kutu(b, (x, -.03 - b[2] / 2 * math.sin(d) - (.03 if m is MESE else 0), zt + b[2] / 2 * math.cos(d) + .002), m, .006, (-d, 0, 0))
    # kaşıklık
    kx, ky = -.72, -.13; torna([(0, 0), (.05, 0), (.055, .005), (.055, .145), (.05, .145), (.048, .01), (0, .01)], (kx, ky, zt), KREM, 56)
    for a, b, L in ((-.03, .01, .30), (.02, .02, .33), (.035, -.012, .28), (-.01, -.02, .31)):
        boru([(kx + a * .4, ky + b, zt + .02), (kx + a * 2.0, ky + b * 1.4, zt + L - .05)], .0055, MESE, False)
        k = torna([(0, -.034), (.013, -.028), (.021, -.008), (.021, .01), (.013, .028), (0, .034)], (kx + a * 2.15, ky + b * 1.45, zt + L - .03), MESE, 24, (0, a * 2.2, 0)); k.scale.y = .32
    # limon kâsesi
    bx, by = .10, -.30; torna([(0, 0), (.05, 0), (.055, .006), (.105, .045), (.145, .088), (.141, .091), (.10, .052), (.045, .014), (0, .012)], (bx, by, zt), BEYAZ, 80)
    for x, y, z, d in ((-.05, .01, .072, .3), (.045, .03, .075, 1.2), (.01, -.05, .073, 2.2), (0, .005, .118, .8), (.07, -.03, .083, 2.8)):
        o = torna([(0, -.043), (.007, -.040), (.022, -.029), (.0315, -.01), (.0315, .01), (.022, .029), (.008, .039), (0, .045)], (bx + x, by + y, zt + z), LIMON, 32, (1.35, d, d))
    # armatür
    musluk((ex, -.085, zt), .40, .21, .0125)
    # zeytinyağı, küçük şişe
    for o in sise(YCAM, .28, .032): o.location = (.93, -.12, zt)
    for o in sise(KCAM, .2, .027): o.location = (1.0, -.10, zt)
    # çaydanlık
    cx, cy = 1.27, -.26; torna([(0, 0), (.095, 0), (.103, .008), (.105, .05), (.092, .105), (.062, .142), (.05, .148), (0, .152)], (cx, cy, zt), MERCAN, 80)
    torna([(0, .15), (.008, .15), (.014, .163), (.008, .175), (0, .177)], (cx, cy, zt), CEVIZ, 24); boru([(cx + .085, cy, zt + .065), (cx + .125, cy, zt + .09), (cx + .158, cy, zt + .135)], .0125, MERCAN)
    boru([(cx + .082 * math.cos(a), cy, zt + .125 + .125 * math.sin(a)) for a in np.linspace(.12, math.pi - .12, 24)], .0065, SIYAH, False)
    # raf altı ışığı
    for x, e in ((-2.15, 2.9), (1.86, 3.6)): alan((x, -.10, ub - .01), (x, -.06, .9), (e, .02), 2.4, '#ffd9a8')
    alan((hx, -.2, 1.59), (hx, -.2, .9), (.4, .1), 1.2, '#ffe6c4')
    if ZEM:
        sandalye((-1.22, -1.52, 0), 2.5); masa((-.80, -1.12, 0), .34, .74)
        saksi((1.78, -.98, 0), .17, .30, MERCAN); bitki((1.78, -.98, .25), .8, 20, 5, .05)
    oda('tablo'); dunya('#dbe8f7', .62); gunes(3.6, (.35, -1.6, 0) if ZEM else (.25, 0, 1.38)); oda_yansimasi()


def espresso(mx, my, zt):
    kutu((.74, .44, .055), (mx, my, zt + .055), CELIK, .008); kutu((.70, .24, .30), (mx, my + .09, zt + .22), CELIK, .01); kutu((.78, .46, .13), (mx, my, zt + .40), MERCAN, .03); kutu((.72, .40, .012), (mx, my, zt + .473), CELIK, .004)
    kutu((.60, .22, .008), (mx, my - .10, zt + .086), SIYAH, .002)
    for s in (-1, 1):
        for t in (-1, 1): torna([(0, 0), (.02, 0), (.016, .03), (0, .03)], (mx + s * .33, my + t * .17, zt), SIYAH, 24)
    for x in (-.18, .13):
        torna([(0, 0), (.036, 0), (.038, .02), (.038, .05), (0, .05)], (mx + x, my - .12, zt + .29), KROM, 40); torna([(0, 0), (.032, 0), (.034, .02), (0, .02)], (mx + x, my - .12, zt + .268), KROM, 40)
        boru([(mx + x, my - .15, zt + .28), (mx + x + .01, my - .28, zt + .262)], .0115, CEVIZ, False); boru([(mx + x, my - .12, zt + .27), (mx + x, my - .12, zt + .24)], .007, KROM, False)
        koy_f = fincan(BEYAZ, .034)
        for o in koy_f: o.location = (mx + x, my - .12, zt + .09)
    boru([(mx + .33, my - .2, zt + .36), (mx + .36, my - .24, zt + .30), (mx + .345, my - .235, zt + .13)], .005, KROM)
    torna([(0, 0), (.032, 0), (.032, .012), (0, .014)], (mx, my - .23, zt + .40), PIRINC, 40, (math.pi / 2, 0, 0))
    f = fincan(BEYAZ, .038)
    for i in range(6): koy(f, (mx - .29 + i * .112, my - .06, zt + .479), -.3)
    sakla(f)


def bar():
    global D
    D = duvar(-.01, 1.05); seramik_zemin(mat('zemin2', '#6d5a4c', .4, bump=(6, .05, .004)), .6, .004, -4.2, 14, 7)
    # tezgâh
    kutu((9, .78, .055), (0, .27, 1.085), KUVARS, .006); kutu((9, .03, .02), (0, -.015, 1.048), PIRINC, .003)
    boru([(-4.4, -.17, .2), (4.4, -.17, .2)], .019, PIRINC, False)
    for x in (-3.2, -1.9, -.65, .65, 1.9, 3.2): boru([(x, 0, .2), (x, -.17, .2)], .011, PIRINC, False); torna([(0, 0), (.035, 0), (.035, .008), (0, .01)], (x, 0, .2), PIRINC, 32, (math.pi / 2, 0, 0))
    # arka duvar, raflar
    D += delikli(-5, 5, .3, 3.9, 1.595)
    for z in (1.52, 1.86): kutu((3.7, .22, .035), (0, 1.48, z), CEVIZ, .004); alan((0, 1.5, z - .024), (0, 1.55, z - 1), (3.5, .02), 5, '#ffc98a')
    fb = [fincan(m, .04) for m in (BEYAZ, TURKUAZ, MERCAN, KREM)]
    sb = [sise(m, h, r) for m, h, r in ((YCAM, .27, .034), (KCAM, .245, .032), (CAM, .26, .034), (KREM, .25, .033), (KCAM, .22, .036))]
    kb = [kavanoz(m, h, .047) for m, h in ((MERCAN, .13), (KOBALT, .15), (KREM, .14), (TURKUAZ, .11))]
    for z in (1.5375, 1.8775):
        x = -1.78
        while x < 1.75:
            t = R.random(); y = 1.46 + R.uniform(-.02, .03)
            if t < .3:
                c = R.choice(fb)
                for i in range(R.choice((1, 2, 2))): koy(c, (x + .04, y, z + i * .043), R.uniform(-.6, .2))
                x += .135
            elif t < .68:
                for i in range(R.choice((1, 2, 3))): koy(R.choice(sb), (x + .035, y + R.uniform(-.02, .03), z)); x += .082
                x += .02
            elif t < .93: koy(R.choice(kb), (x + .05, y, z)); x += .125
            else: saksi((x + .06, y, z), .05, .085, KREM); bitki((x + .06, y, z + .07), .17, 13, int(x * 100) + 500, .05); x += .19
    for q in fb + sb + kb: sakla(q)
    zt = 1.1125; espresso(.98, .30, zt)
    # kek fanusu
    kx, ky = -.98, .18; torna([(0, 0), (.075, 0), (.07, .008), (.02, .025), (.018, .075), (.05, .088), (.158, .092), (.16, .1), (0, .1)], (kx, ky, zt), BEYAZ, 80)
    torna([(0, .1), (.105, .1), (.11, .108), (.11, .165), (.10, .175), (0, .176)], (kx, ky, zt), mat('kek', '#4a2412', .5, bump=(60, .5, .005)), 64); torna([(0, .172), (.108, .172), (.113, .162), (.115, .176), (.10, .188), (0, .19)], (kx, ky, zt), mat('krema', '#f7e3cc', .4), 64)
    for i in range(8): a = i * math.pi / 4; torna([(0, -.012), (.009, -.008), (.012, 0), (.009, .008), (0, .012)], (kx + .08 * math.cos(a), ky + .08 * math.sin(a), zt + .197), MERCAN, 20)
    r = .14; ce = [(r, .102), (r, .18)] + [(r * math.cos(a), .18 + r * .85 * math.sin(a)) for a in np.linspace(.1, math.pi / 2 - .02, 14)]
    o = torna(ce + [(0, .18 + r * .85)], (kx, ky, zt), CAM, 80)
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); q = o.modifiers.new('k', 'SOLIDIFY'); q.thickness = .0025
    torna([(0, .30), (.007, .30), (.014, .315), (.009, .33), (0, .333)], (kx, ky, zt), PIRINC, 24)
    # fincan, menü, vazo
    for o in fincan(TURKUAZ, .042, True): o.location = (.05, .06, zt + .006); o.rotation_euler.z = -.4
    vx = -1.86; torna([(0, 0), (.06, 0), (.085, .03), (.095, .1), (.07, .17), (.04, .205), (.046, .225), (.04, .225), (.034, .205), (0, .2)], (vx, .22, zt), KREM, 72); okaliptus((vx, .22, zt + .2), .48, 4, 7)
    # sarkıtlar
    ic = mat('ampul', '#ffe2b0', .5, parla=14)
    for x in (-2.86, -1.72, -.58, .58, 1.72, 2.86):
        z = 1.98; pr = [(.022, .165), (.05, .16), (.10, .12), (.145, .06), (.168, 0), (.164, 0), (.14, .058), (.096, .115), (.045, .152), (0, .156)]
        torna(pr, (x, -.12, z), MERCAN, 80); boru([(x, -.12, z + .16), (x, -.12, 3.4)], .0032, SIYAH, False); torna([(0, .16), (.022, .16), (.018, .2), (0, .205)], (x, -.12, z), PIRINC, 32)
        torna([(0, .035), (.022, .042), (.03, .065), (.022, .09), (0, .1)], (x, -.12, z), ic, 32)
        l = bpy.data.lights.new('s', 'SPOT'); l.energy = 34; l.spot_size = 2.1; l.spot_blend = .9; l.shadow_soft_size = .045; l.color = rgb('#ffd29a')[:3]; k = bpy.data.objects.new('s', l); k.location = (x, -.14, z + .02); k.rotation_euler = (-.10, 0, 0); sc.collection.objects.link(k)
    # tabureler
    if ZEM:
        masa((-1.12, -1.75, 0), .32, .74); sandalye((-1.62, -1.98, 0), -1.1); sandalye((-.62, -1.6, 0), 1.75)
        for o in fincan(TURKUAZ, .042, True): o.location = (-1.06, -1.80, .746)
    for i, x in enumerate((-2.74, -1.66, -.58, .52, 1.62, 2.70)): tabure((x, -.60, 0), .70, .165, .5 + i * .35, MESE, SIYAH)
    oda('tahta'); dunya('#c9d8ea', .5 if ZEM else .34); alan((-3.4, -4.4, 3.3), (0, 0, .8), (2.2, 1.6), 190, '#fff1de'); alan((3.6, -3.5, 2.2), (.5, 0, .8), (1.5, 1.5), 40, '#cfe0ff'); oda_yansimasi()


def grup(f, yer, don):
    """f'nin çizdiklerini birlikte döndürüp yerine koyar."""
    once = set(sc.objects); f(); e = bpy.data.objects.new('grup', None); sc.collection.objects.link(e)
    for o in set(sc.objects) - once - {e}: o.parent = e
    e.location = yer; e.rotation_euler.z = don


def masa(yer, r, h):
    x, y, _ = yer
    torna([(0, h - .024), (r - .01, h - .024), (r, h - .016), (r, h - .004), (r - .006, h), (0, h)], yer, KUVARS, 96)
    torna([(0, 0), (.19, 0), (.19, .008), (.03, .024), (.02, .05), (.02, h - .04), (.07, h - .024), (0, h - .024)], yer, SIYAH, 64)


def sandalye_ciz(sx, sy):
    kutu((.42, .41, .032), (sx, sy, .455), MESE, .014)
    for a in (-1, 1):
        boru([(sx + a * .175, sy - .17, .45), (sx + a * .195, sy - .195, 0)], .0145, MESED, False); boru([(sx + a * .20, sy + .215, 0), (sx + a * .175, sy + .17, .45), (sx + a * .18, sy + .225, .86)], .0145, MESED)
        boru([(sx + a * .185, sy - .18, .2), (sx + a * .187, sy + .19, .2)], .009, MESE, False)
    boru([(sx - .185, sy + .222, .80), (sx, sy + .262, .81), (sx + .185, sy + .222, .80)], .02, MESE)
    for i in range(5): x = (i - 2) * .066; boru([(sx + x, sy + .165, .465), (sx + x * 1.05, sy + .245 - abs(x) * .1, .80)], .0065, MESE, False)


def sandalye(yer, don=0):
    grup(lambda: sandalye_ciz(0, 0), yer, don)


def ebat():
    global D
    D = duvar(-.01, 3.2); seramik_zemin(ZEMIN, .6, .004, -4.2, 14, 7)
    # 210 cm kapı
    kx, g, h = -2.62, .82, 2.10; K = mat('kapi', '#1c7f8c', .42, sir=.15); P = mat('pervaz', '#f1efea', .45)
    kutu((g, .04, h), (kx, -.005, h / 2), K, .003)
    for z, b in ((1.50, .86), (.52, .62)):
        for q in ((0, z + b / 2, .60, .02), (0, z - b / 2, .60, .02), (-.29, z, .02, b), (.29, z, .02, b)): kutu((q[2], .022, q[3]), (kx + q[0], -.028, q[1]), K, .007)
    for s in (-1, 1): kutu((.075, .05, h + .075), (kx + s * (g / 2 + .0375), -.02, (h + .075) / 2), P, .006)
    kutu((g + .15, .055, .075), (kx, -.02, h + .0375), P, .006)
    torna([(0, 0), (.026, 0), (.026, .01), (0, .012)], (kx + .345, -.026, 1.02), PIRINC, 32, (math.pi / 2, 0, 0)); boru([(kx + .345, -.03, 1.02), (kx + .345, -.075, 1.02), (kx + .235, -.08, 1.02)], .009, PIRINC, False)
    # süpürgelik
    # sandalye
    sx, sy = -1.72, -.33; sandalye_ciz(sx, sy)
    torna([(0, 0), (.13, .0), (.155, .012), (.15, .03), (0, .036)], (sx, sy - .01, .47), mat('minder', '#e0573c', .95, kadife=.5, bump=(200, .5, .003)), 60)
    dunya('#dbe8f7', .7); gunes(3.0, (.6, 0, 1.25), (.6, .8, -.55)); oda_yansimasi()


def yastik(b, yer, m, don=(0, 0, 0), e=4.5):
    """Dolgun minder: kenarları incelen, köşeleri yuvarlak kutu."""
    v, f = [], []; N, M = 48, 24; S = lambda q, k: math.copysign(abs(q) ** (2 / k), q)
    for j in range(M + 1):
        p = -math.pi / 2 + math.pi * j / M
        for i in range(N): a = 2 * math.pi * i / N; v.append((b[0] / 2 * S(math.cos(p), 3.8) * S(math.cos(a), e), b[1] / 2 * S(math.cos(p), 3.8) * S(math.sin(a), e), b[2] / 2 * S(math.sin(p), 2.9)))
    for j in range(M):
        for i in range(N): k = (i + 1) % N; f.append((j * N + i, j * N + k, (j + 1) * N + k, (j + 1) * N + i))
    o = ekle('yastik', v, f, m); o.location = yer; o.rotation_euler = don; return o


def kumas(ad, renk): return mat(ad, renk, .95, kadife=.35, bump=(260, .5, .003))


def kanepe(x, y, w, m, minder):
    """Arkası y'de, öne bakan kanepe."""
    kutu((w, .86, .20), (x, y - .43, .25), m, .04)
    kutu((w, .22, .58), (x, y - .11, .47), m, .07)
    for s in (-1, 1): kutu((.20, .89, .46), (x + s * (w / 2 - .09), y - .435, .38), m, .07)
    n = 3 if w > 1.8 else 2; g = (w - .36) / n
    for i in range(n):
        u = x - w / 2 + .18 + (i + .5) * g
        yastik((g + .02, .68, .20), (u, y - .53, .43), m); yastik((g, .20, .44), (u, y - .27, .66), m, (-.16, 0, 0))
    for u, r, q in minder: yastik((.42, .15, .42), (x + u, y - .44, .69), r, (-.32, q, q * .6))
    for a in (-1, 1):
        for b in (.08, .78): torna([(0, 0), (.016, 0), (.022, .16), (0, .16)], (x + a * (w / 2 - .1), y - b, 0), CEVIZ, 24)


def berjer(yer, don, m):
    def c():
        kutu((.70, .68, .14), (0, 0, .30), m, .05); yastik((.56, .60, .19), (0, -.05, .42), m); kutu((.70, .15, .60), (0, .29, .58), m, .07)
        for s in (-1, 1): kutu((.12, .66, .34), (s * .32, 0, .44), m, .055)
        for a in (-1, 1):
            for b in (-1, 1): boru([(a * .27, b * .25, .25), (a * .31, b * .30, 0)], .014, CEVIZ, False)
    grup(c, yer, don)


def abajur(yer, h, r):
    x, y, z = yer
    torna([(0, 0), (r * .75, 0), (r * .75, .012), (.012, .022), (.009, h - r * 1.1), (0, h - r * 1.1)], yer, PIRINC, 48)
    torna([(r, h - r * 1.35), (r * .78, h), (r * .77, h), (r * .985, h - r * 1.35)], yer, mat('abajur', '#ffe9cb', .8, parla=1.1), 72)
    l = bpy.data.lights.new('ab', 'POINT'); l.energy = 5; l.shadow_soft_size = .06; l.color = rgb('#ffd7a0')[:3]; k = bpy.data.objects.new('ab', l); k.location = (x, y, z + h - r * .7); sc.collection.objects.link(k)


def salon():
    global D
    D = duvar(-.01, 3.2); KETEN = kumas('keten', '#d9d2c5'); ADA = kumas('ada', '#2f6f78'); KIREMIT = kumas('kiremit', '#c9573a'); HARDAL = kumas('hardal', '#d99a2b')
    if ZEM:
        kanepe(-.25, -.06, 2.25, KETEN, ((-.78, KIREMIT, .12), (-.42, ADA, -.08), (.74, HARDAL, -.14)))
        torna([(0, .33), (.38, .33), (.39, .338), (.39, .358), (.38, .366), (0, .366)], (-.38, -1.72, 0), CEVIZ, 96)
        for i in range(3): a = i * 2.094 + .5; boru([(-.38 + .16 * math.cos(a), -1.72 + .16 * math.sin(a), .33), (-.38 + .30 * math.cos(a), -1.72 + .30 * math.sin(a), 0)], .015, CEVIZ, False)
        for i, m in enumerate((KREM, TURKUAZ)): kutu((.24 - i * .03, .17, .026), (-.48, -1.74, .38 + i * .027), m, .002, (0, 0, .3 - i * .2))
        torna([(0, 0), (.045, 0), (.062, .04), (.05, .10), (.028, .13), (.034, .145), (.028, .145), (0, .12)], (-.22, -1.66, .366), KREM, 64); okaliptus((-.22, -1.66, .49), .26, 3, 5)
        berjer((1.62, -1.12, 0), -.85, ADA)
        abajur((-1.72, -.36, 0), 1.0, .17); saksi((1.42, -.32, 0), .17, .32, KREM); bitki((1.42, -.32, .27), .8, 22, 5, .05)
        kutu((.95, .36, .56), (-2.62, -.20, .40), CEVIZ, .005); [kutu((.46, .014, .52), (-2.62 + a * .235, -.385, .40), CEVIZ, .002) for a in (-1, 1)]; [boru([(-2.62 + a * .04, -.40, .36), (-2.62 + a * .04, -.40, .46)], .005, PIRINC, False) for a in (-1, 1)]
        [torna([(0, 0), (.014, 0), (.02, .12), (0, .12)], (-2.62 + a * .42, -.20 + b * .13, 0), PIRINC, 20) for a in (-1, 1) for b in (-1, 1)]
        torna([(0, 0), (.05, 0), (.085, .05), (.09, .12), (.06, .19), (.032, .22), (.04, .24), (.034, .24), (0, .2)], (-2.82, -.2, .68), MERCAN, 72); okaliptus((-2.82, -.2, .9), .42, 8, 6)
        for i, (m, q) in enumerate(((KREM, .30), (KOBALT, .27))): kutu((q, .2, .03), (-2.42, -.2, .696 + i * .031), m, .002, (0, 0, .1 * i))
        saksi((2.72, -.42, 0), .20, .36, TURKUAZ); bitki((2.72, -.42, .31), 1.05, 24, 7, .05)
    else:
        # solda televizyon ve asma konsol, sağda şömine
        w, x = 1.7, -1.1; kutu((w, .40, .30), (x, -.20, .40), CEVIZ, .005)
        for i in range(3): kutu((w / 3 - .008, .014, .28), (x + (i - 1) * w / 3, -.405, .40), CEVIZ, .002); boru([(x + (i - 1) * w / 3 - .07, -.43, .505), (x + (i - 1) * w / 3 + .07, -.43, .505)], .005, PIRINC, False)
        kutu((1.22, .035, .70), (x, -.04, 1.36), SIYAH, .006); kutu((1.195, .004, .675), (x, -.059, 1.36), mat('ekran', '#0b0d11', .12, sir=.5), 0)
        abajur((-1.77, -.2, .55), .40, .11)
        for i, (m, q) in enumerate(((KREM, .30), (MERCAN, .28), (KOBALT, .25))): kutu((q, .2, .03), (-1.22, -.2, .566 + i * .031), m, .002, (0, 0, .06 * (i - 1)))
        torna([(0, 0), (.05, 0), (.085, .05), (.09, .12), (.06, .19), (.032, .22), (.04, .24), (.034, .24), (0, .2)], (-.40, -.2, .55), KREM, 72); okaliptus((-.40, -.2, .77), .40, 8, 6)
        govde(.55, 1.65, 3.3, .35, (.78, 1.42, .28, .78)); odun(1.1, -.17, .285, .24, 4, 3)
        alev = mat('alev', '#ff8a2a', .5, parla=3.2); q = random.Random(5)
        for i in range(9): h = q.uniform(.07, .17); torna([(0, 0), (.016, .012), (.021, .04), (.012, h * .7), (0, h)], (.93 + i * .042, -.17 + q.uniform(-.04, .04), .40), alev, 20, (q.uniform(-.1, .1), q.uniform(-.2, .2), 0))
        l = bpy.data.lights.new('ates', 'POINT'); l.energy = 7; l.shadow_soft_size = .08; l.color = rgb('#ff9a45')[:3]; k = bpy.data.objects.new('ates', l); k.location = (1.1, -.30, .52); sc.collection.objects.link(k)
        berjer((2.02, -.78, 0), -.55, KIREMIT); saksi((-2.24, -.30, 0), .15, .28, TURKUAZ); bitki((-2.24, -.30, .23), .8, 20, 5, .05)
        saksi((2.80, -.34, 0), .20, .38, KREM); bitki((2.80, -.34, .33), 1.15, 24, 7, .05)
    oda('tablo'); dunya('#dbe8f7', .62); gunes(3.6, (.1, -1.5, 0) if ZEM else (.35, 0, 1.2)); oda_yansimasi()


def ortanca(yer, r, m, tohum):
    """Saksıdan taşan küçük çiçek öbekleri."""
    q = random.Random(tohum); bitki(yer, r * 1.5, 22, tohum, .09, 1.5); a = torna([(0, -.012), (.013, -.006), (.016, .002), (.009, .011), (0, .013)], (0, 0, -50), m, 10)
    for i in range(46): t, u = q.uniform(0, 6.283), math.sqrt(q.random()); kopya(a, (yer[0] + r * u * math.cos(t), yer[1] + r * u * math.sin(t) * .7, yer[2] + r * (1.25 - .55 * u * u) + q.uniform(-.02, .03)), t, q.uniform(.8, 1.35))


def fener(yer, h):
    x, y, z = yer; r = h * .27
    for b, p in (((2 * r, 2 * r, .014), z + .007), ((2 * r, 2 * r, .014), z + h - .007)): kutu(b, (x, y, p), SIYAH, .003)
    for a in (-1, 1):
        for b in (-1, 1): kutu((.012, .012, h), (x + a * (r - .006), y + b * (r - .006), z + h / 2), SIYAH, .001)
    torna([(0, 0), (r * .42, 0), (r * .42, h * .42), (0, h * .42)], (x, y, z + .014), KREM, 32); boru([(x - r * .5, y, z + h), (x, y, z + h * 1.22), (x + r * .5, y, z + h)], .005, SIYAH)


def pergola():
    """Kadrajda yok; zemine çizgi çizgi gölge düşürür."""
    for i in range(18): gizle(kutu((.09, 10, .05), (-6.2 + i * .68, -3.4, 3.0), MESE, 0), camera=False, glossy=False)


def gok():
    """Açık havada arkada görünen gökyüzü; ışığı etkilemez."""
    o = kutu((90, .1, 50), (0, 20, 0), mat('gok', '#a8cdee', 1, parla=.75), 0); gizle(o, diffuse=False, glossy=False, shadow=False)


def teras():
    global D
    D = duvar(0, .50); BEJ = kumas('bej', '#e9e2d3'); LACI = kumas('laci', '#27507e'); KIREMIT = kumas('kiremit', '#c9573a')
    # alçak parapet, üstünde çiçeklik, arkada bahçe
    kutu((12, .17, .50), (0, .095, .25), mat('parapet', '#f0ebe1', .85, bump=(14, .15, .004)), 0); kutu((12, .26, .04), (0, .08, .52), mat('harpusta', '#cfc6b6', .6, bump=(30, .2, .003)), .006)
    kutu((14, .1, 1.7), (0, 1.5, 0), mat('bahce', '#3d6340', .95, bump=(3, .6, .1)), 0); gok()
    r = random.Random(9)
    for i in range(26): bitki((-6.2 + i * .5, 2.0 + .4 * (i % 3), .5), 1.15 + r.uniform(0, .45), 22, 90 + i, .08, .9)
    for i in range(25): bitki((-4.8 + i * .4, .42 + .16 * (i % 2), .35), .85 + .12 * (i % 3), 20, 60 + i, .06, .8)
    kanepe(-.40, -.12, 1.95, BEJ, ((-.62, LACI, .12), (-.28, KIREMIT, -.08), (.62, LACI, -.13)))
    # ahşap çıtalı sehpa
    for i in range(7): kutu((.80, .062, .024), (-.40, -1.82 + (i - 3) * .072, .35), MESE, .003)
    for a in (-1, 1): kutu((.05, .46, .05), (-.40 + a * .34, -1.82, .313), MESE, .003); [kutu((.05, .05, .30), (-.40 + a * .34, -1.82 + b * .2, .15), MESE, .003) for b in (-1, 1)]
    torna([(0, 0), (.05, 0), (.055, .006), (.105, .045), (.145, .088), (.141, .091), (.10, .052), (.045, .014), (0, .012)], (-.53, -1.82, .362), TURKUAZ, 80)
    for x, y, z, k in ((-.05, .01, .072, .3), (.045, .03, .075, 1.2), (.01, -.05, .073, 2.2), (0, .005, .118, .8)): torna([(0, -.043), (.007, -.040), (.022, -.029), (.0315, -.01), (.0315, .01), (.022, .029), (.008, .039), (0, .045)], (-.53 + x, -1.82 + y, .362 + z), LIMON, 32, (1.35, k, k))
    for x in (-.21, -.12): torna([(0, 0), (.03, 0), (.034, .1), (.032, .1), (.028, .006), (0, .006)], (x, -1.80 - (x + .15), .362), CAM, 40)
    berjer((-1.86, -1.28, 0), .85, BEJ)
    # barbekü tezgâhı: önü karolanır, ağzında odunluk
    bx0, bx1, bd = 1.22, 2.22, .62; govde(bx0, bx1, .84, bd, (1.46, 1.98, .16, .62)); odun(1.72, -.32, .165, .46, 6, 8)
    kutu((bx1 - bx0 + .06, bd + .05, .05), ((bx0 + bx1) / 2, -bd / 2 - .005, .865), KUVARS, .006); kutu((.62, .46, .10), (1.72, -.33, .94), CELIK, .01)
    kapak = torna([(0, -.31), (.20, -.31), (.215, -.30), (.215, .30), (.20, .31), (0, .31)], (1.72, -.33, .99), SIYAH, 64, (0, math.pi / 2, 0)); boru([(1.52, -.565, 1.04), (1.92, -.565, 1.04)], .011, CELIK, False)
    for x in (1.54, 1.90): boru([(x, -.53, 1.04), (x, -.565, 1.04)], .008, CELIK, False)
    saksi((-2.45, -.45, 0), .22, .40, MERCAN); bitki((-2.45, -.45, .34), 1.0, 24, 5, .05); saksi((2.72, -.48, 0), .22, .40, TURKUAZ); bitki((2.72, -.48, .34), 1.0, 24, 9, .05); saksi((.98, -.30, 0), .17, .32, KREM); ortanca((.98, -.30, .28), .22, mat('cicek', '#e2587a', .6), 4)
    saksi((-3.62, -.50, 0), .26, .46, KREM); bitki((-3.62, -.50, .40), 1.35, 26, 15, .055); saksi((3.66, -.56, 0), .26, .46, MERCAN); bitki((3.66, -.56, .40), 1.3, 26, 19, .055); berjer((2.9, -1.68, 0), -.95, LACI); tabure((2.1, -1.78, 0), .42, .18, .3); fener((.98, -.72, 0), .36); fener((.78, -.88, 0), .25); pergola()
    dunya('#cfe2fb', .8); gunes(4.2, (0, 0, 0), (.55, .5, -.8), False); oda_yansimasi()


def balkon():
    global D
    D = duvar(0, .35); BET = mat('beton', '#e4dfd5', .8, bump=(20, .15, .003))
    # döşeme kenarı ve demir korkuluk
    kutu((12, .15, .35), (0, .085, .175), BET, 0); kutu((12, .22, .03), (0, .075, .365), BET, .006); kutu((12, .05, .022), (0, .08, 1.02), SIYAH, .004); kutu((12, .03, .016), (0, .08, .44), SIYAH, .003)
    c = kutu((.014, .014, .64), (-4, .08, .70), SIYAH, 0)
    for i in range(1, 75): kopya(c, (-4 + i * .108, .08, .70))
    # karşı sokak: ağaç tepeleri ve cepheler
    gok(); r = random.Random(4)
    for i in range(13):
        x = -13.6 + i * 2.3; m = mat('cephe%d' % i, ('#e8d9bf', '#d9b79a', '#efe9dd', '#c98f70')[i % 4], .9); kutu((2.2, 2, 12), (x, 12, -6 + r.uniform(0, 1.4)), m, 0)
        for a in (-.6, 0, .6):
            for b in range(4): kutu((.34, .04, .62), (x + a, 10.99, -.3 - b * 1.25), mat('pen', '#4a5a66', .2), 0)
    for i in range(27): bitki((-7.1 + i * .55, 3.2 + .5 * (i % 3), -1.9), 1.7 + .25 * (i % 3), 26, 200 + i, .09, 1.1)
    # korkuluğa asılı çiçeklikler
    for x, m, t in ((-3.25, '#e2587a', 15), (3.25, '#f2efe8', 19), (-2.15, '#f2efe8', 5), (-1.05, '#e2587a', 3), (1.05, '#f2efe8', 9), (2.15, '#e2587a', 7)):
        kutu((.72, .17, .16), (x, -.04, .87), KREM, .008); c = mat('c%d' % t, m, .6)
        for k in (-.22, 0, .22): ortanca((x + k, -.04, .92), .125, c, t + int(k * 100))
    masa((-.10, -1.02, 0), .30, .72); sandalye((-.72, -1.10, 0), -1.35); sandalye((.52, -.95, 0), 1.35)
    for o in fincan(TURKUAZ, .042, True): o.location = (-.20, -1.08, .726)
    for o in fincan(MERCAN, .042, True): o.location = (.06, -.96, .726)
    saksi((1.55, -.40, 0), .19, .34, TURKUAZ); bitki((1.55, -.40, .29), .9, 22, 5, .05); saksi((1.16, -.24, 0), .11, .19, MERCAN); bitki((1.16, -.24, .16), .42, 18, 8, .05)
    saksi((-3.3, -.5, 0), .22, .40, KREM); bitki((-3.3, -.5, .34), 1.15, 24, 25, .05); saksi((3.35, -.52, 0), .22, .40, MERCAN); bitki((3.35, -.52, .34), 1.1, 24, 29, .05); tabure((2.18, -.62, 0), .42, .17, .3); saksi((-2.25, -.40, 0), .20, .36, MERCAN); bitki((-2.25, -.40, .31), 1.0, 22, 9, .05); saksi((-1.62, -.32, 0), .16, .30, KREM); bitki((-1.62, -.32, .25), .62, 20, 12, .06); fener((-1.28, -.5, 0), .32)
    dunya('#cfe2fb', .75); gunes(4.0, (0, 0, 0), (.62, -.55, -.75), False); oda_yansimasi()


def bar_arka():
    """Barın içinden: tezgâhın arkasındaki duvar."""
    global D
    D = duvar(.8, 3.0); zt = .92; kutu((6, .62, .05), (0, -.31, zt - .025), KUVARS, .005); kutu((6, .56, 1.2), (0, -.29, .27), CEVIZ, .003)
    for i in range(-4, 5): kutu((.006, .004, .86), (i * .62, -.571, .44), SIYAH, 0); boru([(i * .62 + .05, -.595, .62), (i * .62 + .05, -.595, .80)], .006, PIRINC, False)
    espresso(-.62, -.31, zt)
    # raflar: seyrek, duvar görünsün
    fb = [fincan(m, .04) for m in (BEYAZ, TURKUAZ, MERCAN, KREM)]; sb = [sise(m, h, r) for m, h, r in ((YCAM, .27, .034), (KCAM, .245, .032), (KREM, .25, .033), (KCAM, .22, .036))]; kb = [kavanoz(m, h, .047) for m, h in ((MERCAN, .13), (KOBALT, .15), (KREM, .14))]
    for z, a, b in ((1.93, -1.75, 1.75), (2.27, -1.75, 1.75)):
        kutu((b - a + .1, .20, .032), ((a + b) / 2, -.10, z), CEVIZ, .004); alan(((a + b) / 2, -.11, z - .02), ((a + b) / 2, -.04, z - 1), (b - a, .02), 2.6, '#ffc98a')
        for x in (a + .12, 0, b - .12): kutu((.02, .16, .008), (x, -.08, z - .02), PIRINC, .001)
        x = a + .03; u = z + .016
        while x < b - .06:
            t = R.random()
            if t < .4: koy(R.choice(fb), (x + .04, -.10, u), R.uniform(-.6, .2)); koy(fb[0], (x + .04, -.10, u + .043), -.3) if R.random() < .5 else None; x += .15
            elif t < .75:
                for i in range(R.choice((2, 3))): koy(R.choice(sb), (x + .035, -.10 + R.uniform(-.02, .02), u)); x += .085
                x += .03
            else: koy(R.choice(kb), (x + .05, -.10, u)); x += .14
    for q in fb + sb + kb: sakla(q)
    # değirmen
    x, y = .12, -.26; kutu((.17, .24, .05), (x, y, zt + .025), SIYAH, .01); kutu((.13, .15, .27), (x, y + .03, zt + .18), SIYAH, .02); torna([(.05, 0), (.085, .12), (.085, .17), (0, .17), (0, .16)], (x, y + .02, zt + .315), KCAM, 56); torna([(0, .17), (.088, .17), (.088, .185), (0, .19)], (x, y + .02, zt + .315), SIYAH, 56); boru([(x, y - .05, zt + .15), (x, y - .15, zt + .14)], .011, CEVIZ, False)
    # eviye armatürü, bardaklar, bitki
    musluk((.72, -.10, zt), .34, .19, .0115); kutu((.42, .32, .004), (.72, -.33, zt + .001), CELIK, .001)
    f = fincan(KREM, .042)
    for i in range(3):
        for j in range(3 - (i == 2)): koy(f, (1.08 + i * .105, -.2, zt + j * .044), -.4)
    sakla(f); torna([(0, 0), (.05, 0), (.075, .03), (.08, .09), (.055, .15), (.034, .18), (.04, .195), (.034, .195), (0, .17)], (-1.33, -.2, zt), KREM, 72); okaliptus((-1.33, -.2, zt + .17), .42, 4, 7)
    oda(); dunya('#c9d8ea', .4); alan((-2.6, -3.6, 3.2), (0, 0, 1.4), (2.2, 1.6), 150, '#fff1de'); alan((3.0, -3.2, 2.2), (.4, 0, 1.4), (1.5, 1.5), 40, '#cfe0ff'); oda_yansimasi()


globals()[AD.replace('-zemin', '').replace('-', '_')]()

# ---------- render ----------
sc.render.engine = 'CYCLES'; C = sc.cycles; C.device = 'CPU'; C.samples = ORNEK; C.use_adaptive_sampling = True; C.adaptive_threshold = .015
C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 10; C.transmission_bounces = 10; C.glossy_bounces = 5; C.diffuse_bounces = 4; C.sample_clamp_indirect = 6; C.caustics_refractive = False; C.caustics_reflective = False
sc.render.resolution_x, sc.render.resolution_y = A['px']; sc.render.resolution_percentage = int(OLCEK * 100); sc.render.film_transparent = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('IPLIK', max(2, (os.cpu_count() or 4) - 2)))
esya = [o for o in sc.objects if o not in D and o.type in ('MESH', 'CURVE')]
GORUNUR = {o.name: o.visible_camera for o in esya}


def duvar_mat(tur):
    m = bpy.data.materials.new(tur)
    if not m.node_tree: m.use_nodes = True
    t = m.node_tree; N, L = t.nodes, t.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); d = N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.8, .8, .8, 1) if tur == 'isik' else (.45, .45, .43, 1)
    if tur == 'on':  # kamera duvarı delik görür, ışık duvardan sekmeye devam eder
        h = N.new('ShaderNodeHoldout'); x = N.new('ShaderNodeMixShader'); p = N.new('ShaderNodeLightPath')
        L.new(p.outputs['Is Camera Ray'], x.inputs[0]); L.new(d.outputs[0], x.inputs[1]); L.new(h.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0])
    elif tur == 'parlak':
        g = N.new('ShaderNodeBsdfPrincipled'); g.inputs['Base Color'].default_value = (0, 0, 0, 1); g.inputs['Roughness'].default_value = .13; L.new(g.outputs[0], o.inputs[0])
    else: L.new(d.outputs[0], o.inputs[0])
    return m


def ciz(tur):
    m = duvar_mat(tur); gor = tur == 'on'
    for o in D: o.data.materials[0] = m
    for o in esya: o.visible_camera = gor and GORUNUR[o.name]
    # ışık ve yansıma yumuşaktır, düşük çözünürlük yeter
    sc.render.resolution_percentage = int(OLCEK * {'on': 100, 'isik': 55, 'parlak': 45}[tur])
    s = sc.render.image_settings; v = sc.view_settings; y = os.path.join(TMP, tur)
    if gor: s.file_format = 'PNG'; s.color_mode = 'RGBA'; s.color_depth = '8'; v.view_transform = 'Khronos PBR Neutral'; v.exposure = POZ; y += '.png'
    else: s.file_format = 'OPEN_EXR'; s.color_mode = 'RGBA'; s.color_depth = '32'; y += '.exr'
    sc.render.filepath = y; bpy.ops.render.render(write_still=True)
    if gor: return Image.open(y).convert('RGBA')
    im = bpy.data.images.load(y); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1]


def srgb(a): a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)


def yaz(a, ad, q):
    Image.fromarray((srgb(a) * 255 + .5).astype(np.uint8), 'RGB').save(os.path.join(CIKTI, ad), quality=q, method=6)


def uzat(a, ic):
    """Yüzeylerin kenarını dışarı uzatır; eşya ve duvar diplerinde açık renk çizgi kalmaz."""
    ic = ic.copy()
    for _ in range(8):
        for y, x in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            k = np.roll(ic, (y, x), (0, 1)) & ~ic
            if y: k[0 if y > 0 else -1] = False
            else: k[:, 0 if x > 0 else -1] = False
            a[k] = np.roll(a, (y, x), (0, 1))[k]; ic |= k


def cam_parla(im):
    """Duş camının üstüne eğik, yumuşak ışık şeritleri çizer."""
    if not CAMLAR: return im
    x0, x1, der, h = CAMLAR; u, g = A['uzak'], A['goz']; a = np.asarray(im).astype(np.float32) / 255; H, W = a.shape[:2]; en = 36 * u / kam.lens
    X = ((np.arange(W) + .5) / W - .5 + kam.shift_x)[None] * en; Z = (((H / 2 - np.arange(H) - .5) / W + kam.shift_y)[:, None]) * en; k = (u - der) / u
    f = lambda t: .035 + .13 * np.exp(-((t - .95) / .13) ** 4) + .08 * np.exp(-((t - 1.32) / .045) ** 4)
    on = np.broadcast_to((X * k > x0) & (X * k < x1), (H, W)) & (g + Z * k > .02) & (g + Z * k < h); w = np.where(on, f((X * k - x0) * 1.0 + (g + Z * k) * .55 - .1), 0)
    for xs in (x0, x1):
      m = u * xs / np.maximum(X, .01); z = g + Z * m / u; yan = np.broadcast_to((m > u - der) & (m < u), (H, W)) & (z > .02) & (z < h) & ~on; w = np.where(yan, f((u - m) + z * .55) * .8, w)
    al = a[..., 3]; ya = w + al * (1 - w); r = (w[..., None] + a[..., :3] * (al * (1 - w))[..., None]) / np.maximum(ya, 1e-4)[..., None]
    a[..., :3] = np.where(w[..., None] > 0, r, a[..., :3]); a[..., 3] = ya; return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')


os.makedirs(CIKTI, exist_ok=True)
if 'detay' in sys.argv[5:]:  # aynı kamera, yalnız kadraj daralır; pozlama ana çizimle aynı
    en, ust = A['en'] / YAKIN, A['alt'] + BOY
    q = OLCEK; OLCEK, C.samples = .3, 32; a = ciz('isik'); OLCEK, C.samples = q, ORNEK; L = a[..., :3][a[..., 3] > .99]; POZ = min(.85, math.log2(.92 / np.percentile(L.mean(1), 96)) + .3)
    kam.lens = 36 * A['uzak'] / en
    for i, (x, y) in enumerate(DETAY[AD]):
        kam.shift_x = (x - .5) * A['en'] / en; kam.shift_y = (ust - y * BOY - A['goz']) / en
        cam_parla(ciz('on')).save(os.path.join(CIKTI, f'{AD}-d{i + 1}.webp'), quality=84, method=6)
    print('BITTI', AD, 'detay', 'poz', round(POZ, 2), flush=True); sys.exit()
a = ciz('isik'); ic = a[..., 3] > .99; L = a[..., :3]; p = np.percentile(L[ic].mean(1), 96); L = L / p * .97; L[~ic] = 1; uzat(L, ic); yaz(L, AD + '-isik.webp', 84)
b = ciz('parlak'); ic = b[..., 3] > .99; b = b[..., :3].copy(); b[~ic] = 0; b = np.maximum(0, b - np.percentile(b[ic], 8)); uzat(b, ic); yaz(b * 1.25 / p, AD + '-parlak.webp', 78)
POZ = min(.85, math.log2(.92 / p) + .3)  # eşyalar duvarla aynı pozlamada olsun
cam_parla(ciz('on')).save(os.path.join(CIKTI, AD + '-on.webp'), quality=86, method=6)
print('BITTI', AD, 'isik', round(float(p), 3), 'poz', round(POZ, 2), flush=True)
