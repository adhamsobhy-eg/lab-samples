# -*- coding: utf-8 -*-
"""Generate clean tube / syringe illustrations as SVG (site-owned artwork, no licence)."""
import os

OUT = '/tmp/svg'
os.makedirs(OUT, exist_ok=True)

NAVY = '#001C43'
LINE = '#C9D4E3'
BLOOD = '#A3272F'
PLASMA = '#F0CE7B'
GEL = '#E8E2D2'

TUBES = [
    ('tu_green', '#2F7D3A', '#256330', 'هيبارين', 'Heparin', 'whole'),
    ('tu_lgreen', '#8FC24B', '#6F9C36', 'هيبارين + جل', 'PST / gel', 'pst'),
    ('tu_rblue', '#1F3F9E', '#162F7A', 'عناصر نادرة', 'Trace elements', 'whole'),
    ('tu_tan', '#B98A5E', '#96694A', 'رصاص', 'Lead', 'whole'),
]


def tube(key, cap, cap_dark, ar, en, kind):
    body_top, body_bot = 150, 880
    fill_top = 300
    parts = []
    parts.append('<defs>'
                 '<linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">'
                 '<stop offset="0" stop-color="#DCE5F0"/><stop offset=".18" stop-color="#F7FAFE"/>'
                 '<stop offset=".62" stop-color="#EDF2F9"/><stop offset="1" stop-color="#CBD6E4"/></linearGradient>'
                 '<linearGradient id="cap" x1="0" y1="0" x2="1" y2="0">'
                 f'<stop offset="0" stop-color="{cap_dark}"/><stop offset=".35" stop-color="{cap}"/>'
                 f'<stop offset=".75" stop-color="{cap}"/><stop offset="1" stop-color="{cap_dark}"/></linearGradient>'
                 '<linearGradient id="liq" x1="0" y1="0" x2="1" y2="0">'
                 f'<stop offset="0" stop-color="{BLOOD}" stop-opacity=".95"/>'
                 f'<stop offset=".3" stop-color="#C6394A"/><stop offset=".75" stop-color="{BLOOD}"/>'
                 f'<stop offset="1" stop-color="#7E1B22"/></linearGradient>'
                 '</defs>')
    # shadow
    parts.append('<ellipse cx="300" cy="905" rx="120" ry="18" fill="#0B1A2E" opacity=".10"/>')
    # body
    parts.append(f'<rect x="215" y="{body_top}" width="170" height="{body_bot-body_top}" rx="26" fill="url(#glass)" stroke="{LINE}" stroke-width="3"/>')
    # liquid
    if kind == 'pst':
        parts.append(f'<path d="M222 {fill_top} h156 v310 a20 20 0 0 1 -20 20 h-116 a20 20 0 0 1 -20 -20 z" fill="url(#liq)"/>')
        parts.append('<rect x="222" y="452" width="156" height="26" fill="' + GEL + '" opacity=".95"/>')
        parts.append(f'<path d="M222 {fill_top} h156 v152 h-156 z" fill="{PLASMA}"/>')
        parts.append(f'<path d="M222 {fill_top} h156 v152 h-156 z" fill="#fff" opacity=".18"/>')
    else:
        parts.append(f'<path d="M222 {fill_top} h156 v462 a20 20 0 0 1 -20 20 h-116 a20 20 0 0 1 -20 -20 z" fill="url(#liq)"/>')
        parts.append(f'<path d="M222 {fill_top} h156 v40 h-156 z" fill="#fff" opacity=".16"/>')
    # meniscus
    parts.append(f'<rect x="222" y="{fill_top-6}" width="156" height="8" rx="4" fill="#fff" opacity=".35"/>')
    # label
    parts.append('<rect x="215" y="560" width="170" height="190" fill="#FBFCFE" opacity=".97"/>')
    parts.append('<rect x="215" y="560" width="170" height="6" fill="#DDE6F1"/>')
    parts.append('<rect x="215" y="744" width="170" height="6" fill="#DDE6F1"/>')
    parts.append('<rect x="234" y="586" width="132" height="10" rx="5" fill="#B9C6D8"/>')
    parts.append('<rect x="234" y="606" width="86" height="10" rx="5" fill="#D3DDEA"/>')
    for i, w in enumerate([4, 3, 6, 3, 5, 3, 4, 6, 3, 5, 4, 3, 6, 4, 3]):
        parts.append(f'<rect x="{238+i*9}" y="636" width="{w}" height="58" fill="{NAVY}" opacity=".82"/>')
    parts.append(f'<circle cx="248" cy="716" r="9" fill="{cap}"/>')
    parts.append('<rect x="266" y="708" width="76" height="8" rx="4" fill="#C6D2E2"/>')
    # glass highlight
    parts.append('<rect x="236" y="168" width="18" height="700" rx="9" fill="#fff" opacity=".55"/>')
    # cap
    parts.append(f'<rect x="206" y="66" width="188" height="108" rx="18" fill="url(#cap)"/>')
    parts.append(f'<rect x="206" y="66" width="188" height="20" rx="10" fill="#fff" opacity=".22"/>')
    parts.append(f'<rect x="206" y="152" width="188" height="22" rx="10" fill="#000" opacity=".14"/>')
    parts.append('<rect x="222" y="84" width="14" height="72" rx="7" fill="#fff" opacity=".28"/>')
    # rim under cap
    parts.append(f'<rect x="215" y="146" width="170" height="14" rx="7" fill="#B9C6D8" opacity=".55"/>')
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1000" viewBox="0 0 600 1000">'
           '<rect width="600" height="1000" fill="#071426"/>' + ''.join(parts) + '</svg>')
    open(os.path.join(OUT, key + '.svg'), 'w', encoding='utf-8').write(svg)


for t in TUBES:
    tube(*t)


def syringe():
    p = []
    p.append('<defs>'
             '<linearGradient id="barrel" x1="0" y1="0" x2="0" y2="1">'
             '<stop offset="0" stop-color="#C6D2E2"/><stop offset=".16" stop-color="#FAFCFF"/>'
             '<stop offset=".72" stop-color="#E9EFF7"/><stop offset="1" stop-color="#C0CDDE"/></linearGradient>'
             '<linearGradient id="blood" x1="0" y1="0" x2="0" y2="1">'
             f'<stop offset="0" stop-color="#C6394A"/><stop offset=".55" stop-color="{BLOOD}"/>'
             '<stop offset="1" stop-color="#7E1B22"/></linearGradient>'
             '<linearGradient id="cap" x1="0" y1="0" x2="0" y2="1">'
             '<stop offset="0" stop-color="#F0A24A"/><stop offset=".5" stop-color="#E08A2E"/>'
             '<stop offset="1" stop-color="#B96A1C"/></linearGradient>'
             '</defs>')
    p.append('<ellipse cx="500" cy="338" rx="300" ry="14" fill="#0B1A2E" opacity=".07"/>')
    p.append('<rect x="104" y="172" width="116" height="76" rx="14" fill="url(#cap)"/>')
    p.append('<rect x="104" y="172" width="116" height="14" rx="7" fill="#fff" opacity=".30"/>')
    p.append('<rect x="216" y="186" width="22" height="48" rx="6" fill="#B9C6D8"/>')
    p.append('<rect x="232" y="140" width="530" height="140" rx="24" fill="url(#barrel)" stroke="#C9D4E3" stroke-width="3"/>')
    p.append('<rect x="242" y="150" width="356" height="120" rx="18" fill="url(#blood)"/>')
    p.append('<rect x="242" y="150" width="360" height="20" rx="10" fill="#fff" opacity=".18"/>')
    for i in range(0, 13):
        x = 250 + i * 40
        h = 30 if i % 5 == 0 else 16
        p.append(f'<rect x="{x}" y="152" width="3" height="{h}" fill="#fff" opacity=".85"/>')
    p.append('<rect x="600" y="140" width="120" height="140" fill="#FBFCFE" opacity=".97"/>')
    p.append('<rect x="600" y="140" width="120" height="6" fill="#DDE6F1"/>')
    p.append('<rect x="600" y="274" width="120" height="6" fill="#DDE6F1"/>')
    p.append('<rect x="614" y="168" width="92" height="11" rx="5" fill="#B9C6D8"/>')
    p.append('<rect x="614" y="190" width="64" height="9" rx="4" fill="#D3DDEA"/>')
    p.append('<circle cx="614" cy="222" r="7" fill="#E08A2E"/>')
    p.append('<rect x="630" y="217" width="72" height="8" rx="4" fill="#C6D2E2"/>')
    p.append('<rect x="762" y="196" width="120" height="28" rx="6" fill="#A9B9CC"/>')
    p.append('<rect x="880" y="160" width="26" height="100" rx="12" fill="#8CA0B9"/>')
    p.append('<rect x="904" y="150" width="46" height="120" rx="16" fill="#7C90A9"/>')
    p.append('<rect x="742" y="126" width="22" height="168" rx="10" fill="#B9C6D8"/>')
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="420" viewBox="0 0 1000 420">'
           '<rect width="1000" height="420" fill="#071426"/>' + ''.join(p) + '</svg>')
    open(os.path.join(OUT, 'ct_abgsyringe.svg'), 'w', encoding='utf-8').write(svg)


syringe()
print(sorted(os.listdir(OUT)))
