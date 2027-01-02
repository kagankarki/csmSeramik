"""Fotoğrafı bulunamayan veya fotoğrafında ışık patlaması olan karoların yüzlerini modeller.
Çalıştırma: python blender/karolar.py [klasör] [ad ...]   Çıktı: karo/<ad>.jpg (n yüz yan yana)
Renkler üreticinin ürün görselinden ölçüldü; RENK_TAHMIN içindekilerin görseli bulunamadı, adına göre seçildi."""
import bpy, sys, os, math, zlib, tempfile
import numpy as np
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = sys.argv[1] if len(sys.argv) > 1 else os.path.join(KOK, 'karo')
SEC = set(sys.argv[2:])
TMP = tempfile.mkdtemp()

# tür: (en, boy, yüz sayısı, cm başına piksel)
OLCU = {'verano': (10, 30, 4, 16), 'uzun': (7.5, 30, 5, 16), 'on': (10, 10, 5, 20), 'bes': (5, 5, 6, 30), 'metro': (10, 20, 3, 20), 'cubuk': (10, 100, 3, 9), 'altmis': (60, 60, 1, 9), 'plaka': (60, 120, 1, 8)}
# ad: (ölçü, yüzey, renk)   yüzey: firca (el yapımı sır), parlak, mat, pah (eğik kenarlı), yarim (yarım yuvarlak bar çubuğu), mermer
L = {
    'verano-acik-gri': ('verano', 'firca', '#c8c8c5'), 'verano-antrasit': ('verano', 'firca', '#464648'), 'verano-bronz': ('verano', 'firca', '#532a17'), 'verano-beyaz': ('verano', 'firca', '#e6e5e1'),
    'verano-cotto': ('verano', 'firca', '#91573f'), 'verano-kestane': ('verano', 'firca', '#47251c'), 'verano-kirmizi': ('verano', 'firca', '#80141b'), 'verano-krem': ('verano', 'firca', '#c6c0b6'),
    'verano-koyu-yesil': ('verano', 'firca', '#1d4f49'), 'verano-turkuaz': ('verano', 'firca', '#4b80a8'), 'verano-turuncu': ('verano', 'firca', '#a5430a'), 'verano-visne': ('verano', 'firca', '#733d46'),
    'metro-siyah': ('metro', 'pah', '#2e2f31'), 'metro-beyaz': ('metro', 'pah', '#efefec'), 'trentie-yesil': ('metro', 'pah', '#b1cdc1'), 'metro-deep-blue': ('metro', 'pah', '#1d3272'),
    'atelier-amber': ('uzun', 'firca', '#c4861d'), 'atelier-lava': ('uzun', 'firca', '#8a2a18'), 'atelier-cotto': ('uzun', 'firca', '#9a5430'), 'atelier-rose': ('uzun', 'firca', '#c9aaa5'),
    'bumpy-burgundy': ('uzun', 'firca', '#5c1a26'), 'artisan-sky': ('uzun', 'firca', '#bacdd3'), 'bumpy-verde': ('uzun', 'firca', '#2c5650'),
    'retromix-terra-rossa': ('on', 'firca', '#c76748'), 'ral-3009': ('on', 'mat', '#6d342d'), 'alaska-beyaz': ('on', 'parlak', '#ededeb'), 'ral-9016-parlak': ('on', 'parlak', '#f1f1ea'), 'ral-9016-mat': ('on', 'mat', '#eeeee7'),
    'havuz-lacivert': ('on', 'parlak', '#383f8f'), 'melbourne-siyah': ('on', 'mat', '#29292b'), 'pudra': ('on', 'mat', '#d6b4a9'), 'ral-9016-5x5': ('bes', 'parlak', '#f1f1ea'), 'cimen-yesili': ('bes', 'parlak', '#4c7a36'),
    'bar-yesil': ('cubuk', 'yarim', '#0f6a49'), 'bar-bordo': ('cubuk', 'yarim', '#5e1322'), 'bar-gece-mavisi': ('cubuk', 'yarim', '#15254f'), 'bar-turkuaz': ('cubuk', 'yarim', '#0d8a8f'),
    'bar-kirmizi': ('cubuk', 'yarim', '#b0151c'), 'bar-beyaz': ('cubuk', 'yarim', '#eeede8'), 'bar-sari': ('cubuk', 'yarim', '#dea41c'), 'bar-krem': ('cubuk', 'yarim', '#e4dac0'),
    'pro-tech-gri': ('altmis', 'mat', '#c3c4c3'), 'panorama-gri': ('plaka', 'mermer', '#d9d5ce'), 'travertino-gri': ('plaka', 'mermer', '#ded9d3'),
}
RENK_TAHMIN = ['metro-deep-blue', 'atelier-amber', 'atelier-lava', 'atelier-cotto', 'atelier-rose', 'bumpy-burgundy', 'pudra', 'cimen-yesili', 'melbourne-siyah'] + [k for k in L if k.startswith('bar-')]


def dogrusal(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def puslu(r, H, W, s, egim=None):
    """Yumuşak rastgele yüzey: s = (dikey, yatay) pürüz boyu, piksel. Ortalaması 0, sapması 1."""
    f = np.fft.rfft2(r.standard_normal((H, W))); y = np.fft.fftfreq(H)[:, None]; x = np.fft.rfftfreq(W)[None]
    if egim: y, x = y * math.cos(egim) - x * math.sin(egim), y * math.sin(egim) + x * math.cos(egim)
    a = np.fft.irfft2(f * np.exp(-2 * math.pi ** 2 * ((y * s[0]) ** 2 + (x * s[1]) ** 2)), (H, W)); return (a - a.mean()) / a.std()


def yuz(tur, w, h, pc, r):
    """Tek karonun yükseklik haritası (cm) ve renk çarpanı"""
    W, H = round(w * pc), round(h * pc); x = (np.arange(W) + .5) / pc; y = (np.arange(H) + .5) / pc; X, Y = np.meshgrid(x, y)
    d = np.minimum(np.minimum(X, w - X), np.minimum(Y, h - Y)); t = np.ones((H, W))
    if tur == 'firca':
        z = .3 * (1 - np.exp(-d / .28)) + .085 * puslu(r, H, W, (2.2 * pc, 1.5 * pc)) + .012 * puslu(r, H, W, (.55 * pc, .5 * pc))
        t = 1 + .07 * puslu(r, H, W, (2.6 * pc, 1.7 * pc)) + .025 * puslu(r, H, W, (.35 * pc, .3 * pc)) - .2 * np.exp(-d / .22) + r.uniform(-.07, .07)
    elif tur == 'pah': z = np.minimum(d, 1.25) * .42 + .05 * (1 - np.exp(-d / .1)); t = t + r.uniform(-.015, .015)
    elif tur == 'yarim':
        z = 2.1 * np.sqrt(np.clip(1 - ((X - w / 2) / (w / 2)) ** 2, 0, 1)) ** 1.1 * (1 - np.exp(-np.minimum(Y, h - Y) / .5)) + .012 * puslu(r, H, W, (14 * pc, 2 * pc)); t = 1 + .04 * puslu(r, H, W, (9 * pc, 2 * pc)) + r.uniform(-.03, .03)
    elif tur == 'parlak': z = .12 * (1 - np.exp(-d / .14)) + .012 * puslu(r, H, W, (2 * pc, 2 * pc)); t = t + r.uniform(-.02, .02)
    else: z = .1 * (1 - np.exp(-d / .12)) + .0016 * puslu(r, H, W, (.07 * pc, .07 * pc)); t = 1 + .012 * puslu(r, H, W, (.9 * pc, .9 * pc)) + .012 * puslu(r, H, W, (1, 1)) + r.uniform(-.02, .02)
    return z, t


def sahne(z, c, parlak, pc):
    """Yükseklik haritasını ağ yapar, tepeden dik kamerayla çizer"""
    bpy.ops.wm.read_factory_settings(use_empty=True); H, W = z.shape; s = .1 / pc
    X, Y = np.meshgrid(np.arange(W) * s, -np.arange(H) * s); v = np.stack([X, Y, z * .1], -1).reshape(-1, 3)
    i = np.arange(H * W).reshape(H, W); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    m = bpy.data.meshes.new('k'); m.vertices.add(len(v)); m.vertices.foreach_set('co', v.ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel()); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(len(f)) * 4); m.update(calc_edges=True); m.shade_smooth()
    a = m.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([c, np.ones((H, W, 1))], -1).ravel().astype(np.float32))
    o = bpy.data.objects.new('k', m); sc = bpy.context.scene; sc.collection.objects.link(o)
    q = bpy.data.materials.new('k'); q.use_nodes = True; n = q.node_tree.nodes; b = next(u for u in n if u.type == 'BSDF_PRINCIPLED'); k = n.new('ShaderNodeVertexColor'); k.layer_name = 'renk'; q.node_tree.links.new(k.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .35 if parlak else .75; b.inputs['Coat Weight'].default_value = 1 if parlak else 0; b.inputs['Coat Roughness'].default_value = .07; b.inputs['Specular IOR Level'].default_value = .2; m.materials.append(q)
    # Ortam: loş stüdyo ve yanda yumuşak pencere, sırdaki dalgalar onu yakalar
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; g = t.nodes.new('ShaderNodeTexCoord'); p = t.nodes.new('ShaderNodeVectorMath'); p.operation = 'DOT_PRODUCT'; yon = np.array((-.33, .2, 1)); p.inputs[1].default_value = yon / np.linalg.norm(yon); e = t.nodes.new('ShaderNodeValToRGB')
    e.color_ramp.elements[0].position = .9; e.color_ramp.elements[0].color = (.42, .43, .45, 1); e.color_ramp.elements[1].position = .985; e.color_ramp.elements[1].color = (3.6, 3.5, 3.3, 1)
    bg = next(u for u in t.nodes if u.type == 'BACKGROUND'); t.links.new(g.outputs['Generated'], p.inputs[0]); t.links.new(p.outputs['Value'], e.inputs[0]); t.links.new(e.outputs[0], bg.inputs[0])
    l = bpy.data.lights.new('g', 'SUN'); l.energy = 1.6; l.angle = .5; lo = bpy.data.objects.new('g', l); lo.rotation_euler = (-.5, -.75, 0); lo.visible_glossy = False; sc.collection.objects.link(lo)
    d = bpy.data.cameras.new('c'); d.type = 'ORTHO'; d.ortho_scale = max(W, H) * s; co = bpy.data.objects.new('c', d); co.location = ((W - 1) * s / 2, -(H - 1) * s / 2, 5); sc.collection.objects.link(co); sc.camera = co
    sc.render.engine = 'CYCLES'; C = sc.cycles; C.device = 'CPU'; C.samples = 14; C.use_denoising = True; C.max_bounces = 3; r = sc.render; r.resolution_x, r.resolution_y = W, H; r.resolution_percentage = 100; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('IPLIK', 5))
    sc.view_settings.view_transform = 'Raw'; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '32'; r.filepath = os.path.join(TMP, 'k.exr'); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(r.filepath); im.colorspace_settings.name = 'Non-Color'; u = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(u); return u.reshape(H, W, 4)[::-1, :, :3]


def mermer(ad, pc, r):
    """İki mermerin deseni: bükülmüş katmanlar, bulutlar, ince çatlaklar. Renkler üretici görselinden ölçüldü."""
    W, H = 60 * pc, 120 * pc; pal = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in ({'panorama-gri': ['#aba594', '#c3bdab', '#d3cfc4', '#dad6d0', '#e0dedb', '#f0eee9'], 'travertino-gri': ['#beb3ab', '#d0c8c1', '#dad5cf', '#dfdad4', '#e4dfda', '#f2eee9']}[ad])], float)
    pan = ad == 'panorama-gri'; Y, X = np.mgrid[0:H, 0:W].astype(float); P = lambda *s, e=None: puslu(r, H, W, tuple(pc * k for k in s), e)
    bx, by = P(16, 9) * 7 * pc + P(4, 3) * 1.6 * pc, P(16, 9) * 7 * pc + P(4, 3) * 1.6 * pc
    def kay(a): i = np.clip(Y + by, 0, H - 1).astype(int); j = np.clip(X + bx, 0, W - 1).astype(int); return a[i, j]
    # katman yönü: portre karoda damarlar boyuna akar
    kat = kay(P(18, 1.1, e=.35 if pan else .12)) * .5 + kay(P(7, .5, e=.35 if pan else .12)) * .3; bulut = P(11, 7) * .7 + P(3, 2.2) * .35 + P(.8, .7) * .22; ince = P(.18, .14) * .2 + r.standard_normal((H, W)) * .07
    v = bulut * (.85 if pan else .55) + kat * (.75 if pan else .8) + ince * 1.5; v = (v - v.mean()) / v.std()
    sira = np.clip(.5 + v * .2, 0, 1); c = np.stack([np.interp(sira, [0, .12, .34, .55, .76, 1], pal[:, i]) for i in range(3)], -1)
    def damar(a, kal): return np.exp(-(np.abs(a) / np.hypot(*np.gradient(a)) / kal) ** 2)
    var = np.clip(P(9, 6) * .8 - .1, 0, 1)[..., None]; beyaz = damar(kay(P(9, 5)), .22 * pc)[..., None] * var; koyu = damar(kay(P(7, 6)) + .06 * P(.5, .5), .07 * pc)[..., None] * np.clip(P(7, 5) * .9 - .35, 0, 1)[..., None]
    sari = np.clip(P(10, 6) - .5, 0, 1)[..., None]; c = c * (1 - sari * ((.0, .012, .05) if pan else (-.004, .014, .012)))
    c = c * (1 - .65 * beyaz) + pal[5] * .65 * beyaz; c = c * (1 - .5 * koyu) + pal[0] * .62 * .5 * koyu
    return np.clip(c, 0, 255).astype(np.uint8)


for ad, (o, tur, renk) in L.items():
    if SEC and ad not in SEC: continue
    w, h, n, pc = OLCU[o]; r = np.random.default_rng(zlib.crc32(ad.encode()))
    if tur == 'mermer': a = mermer(ad, pc, r)
    else:
        zt = [yuz(tur, w, h, pc, r) for _ in range(n)]; z = np.hstack([q[0] for q in zt]); t = np.hstack([q[1] for q in zt])[..., None]; hed = dogrusal(renk)
        taban = np.clip(hed * np.clip(t, .3, 1.5), .002, .93); a = sahne(z, taban, tur != 'mat', pc).astype(float)
        # Görüntünün ortancası ölçülen renge getirilir; sır parlaması üstte kalır
        for _ in range(3): a = a * (hed / np.maximum(np.median(a.reshape(-1, 3), 0), 1e-4))
        k = .8; a = np.where(a > k, k + (1 - k) * (1 - np.exp(-(a - k) / (1 - k) * .6)), a); a = np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 1e-6, 1) ** (1 / 2.4) - .055); a = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)
    Image.fromarray(a).save(os.path.join(CIKTI, ad + '.jpg'), quality=86, optimize=True); print('TAMAM', ad, a.shape[1::-1], flush=True)
