"""Prepare the illustrated plates for the opening; run before frame rendering."""
import os
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw, ImageOps, ImageFont
import numpy as np

ROOT = Path(__file__).resolve().parent
SIZE = 4096

def prepare(out):
    out = Path(out)
    out.mkdir(exist_ok=True, parents=True)
    random = np.random.default_rng(376)
    def save(pic, name):
        pic.save(out / name, quality=97, subsampling=0, compress_level=1)

    # Displace the stamped edges separately from the pebbled leather. The green
    # channel separates the gilding from the red of the hide really cleanly.
    hide = Image.open(ROOT/'cover.webp').convert('RGB').resize((3072, SIZE), Image.Resampling.LANCZOS)
    stamp = hide.getchannel('G').point(lambda x: max(0, min(255, (x-64)*3.5)))
    save(stamp, 'foil.png')
    # Generate full-resolution tooth, so the interpolated color is not the only
    # source of detail for grazing specular highlights.
    relief = Image.new('L', hide.size)
    red = hide.getchannel('R')
    for y in range(0,SIZE,256):
        rect = 0,y,3072,y+256
        raised = np.asarray(stamp.crop(rect), dtype='float32')/255
        grain = np.asarray(red.crop(rect), dtype='float32')-95
        noise = random.normal(0,6,grain.shape)
        height = 113 + (.8*grain + noise)*(1-raised*.77) + raised*91
        relief.paste(Image.fromarray(np.clip(height,0,255).astype('uint8')),rect)
    save(relief.filter(ImageFilter.GaussianBlur(.53)), 'impress.png')
    # Rich mahogany leather and honey-gold leaf.
    gold = ImageOps.colorize(red, '#bb731a', '#ffdc73', blackpoint=102,whitepoint=247)
    leather = ImageOps.colorize(red, '#3f051e', '#df3136', blackpoint=39,whitepoint=174)
    save(Image.composite(gold, leather, stamp), 'vellum.jpg')
    del hide, relief, gold, leather, red, stamp

    for filename, target in [('map.webp','land'),('stars.jpg','stars')]:
        chart = Image.open(ROOT / filename).convert('RGB').resize((SIZE,2730),Image.Resampling.LANCZOS)
        for y in range(0,2730,130):
            rect=0,y,SIZE,min(y+130,2730)
            p=np.asarray(chart.crop(rect),dtype='float32')
            p+=random.normal(0,2.6,(*p.shape[:2],1))
            chart.paste(Image.fromarray(np.clip(p,0,255).astype('uint8')),rect)
        save(chart, target+'.jpg')

    # Original two-page interlude between the star chart and the pop-up map.
    serif = lambda px: ImageFont.truetype('DejaVuSerif.ttf',px)
    ink = Image.new('RGB',(4096,2730),'#ffedc8'); g=ImageDraw.Draw(ink)
    pages = [('The keeper of stars', [
        'In a quiet corner of the library, a book waited for the moon. On its cover was a golden castle with a tower for every night of the week. And in each tower lived a tiny star.',
        'The stars slept all day, tucked safely between the pages. At night they had a very important job. They lit the way for all the stories that were looking for a home.',
        'One evening, just as the lamps were being lit, the youngest star heard a little tap at the window. There on the sill was a story so small that it had not yet found its name.'
    ]), ('A light in the window', [
        '“Come in,” said the star. “I know just the place for you.” She took a deep breath and blew a trail of light across the room. The story followed it all the way to the little red book.',
        'The cover lifted. The pages fluttered like the wings of a bird. A river began to wind through the valley and the stone towers rose out of the paper, one by one.',
        'High above the castle, the moon opened one sleepy eye. It had been waiting a very long time to hear this story. Now, at last, it could begin.'
    ])]
    def jewel(x,y,r):
        g.polygon([(x,y-r),(x+.25*r,y-.25*r),(x+r,y),(x+.25*r,y+.25*r),(x,y+r),(x-.25*r,y+.25*r),(x-r,y),(x-.25*r,y-.25*r)],fill='#c08738')
    for i,(title,paragraphs) in enumerate(pages):
        page=2048*i;cx=page+1024
        g.rounded_rectangle((page+145,150,page+1903,2580),42,outline='#b07e43',width=7)
        g.rectangle((page+169,174,page+1879,2556),outline='#cea169',width=3)
        for x in (page+170,page+1878):
            for y in (174,2556):jewel(x,y,49)
        g.text((cx,340), 'C H A P T E R   '+('I' if not i else 'I I'),font=serif(48),fill='#98593e',anchor='mm')
        g.text((cx,487),title,font=serif(114),fill='#19314d',anchor='mm');jewel(cx,623,35)
        g.line((cx-330,623,cx-60,623),fill='#b2773c',width=4);g.line((cx+60,623,cx+330,623),fill='#b2773c',width=4)
        y=705;body=serif(52)
        for paragraph in paragraphs:
            words=paragraph.split(' ');line=''
            for word in words+['']:
                if not word or body.getlength(line+word)>1500:
                    g.text((page+275,y),line,font=body,fill='#563e30');y+=76;line=''
                line+=word+' '
            y+=48
        g.text((cx,2430),str(i+1),font=serif(54),fill='#8a4d2f',anchor='mm')
    save(ink,'printed.jpg')
    # Each visible signature has its own slightly irregular deckled line.
    edge = Image.new('RGB',(1024,512),'#ecd1a2'); g=ImageDraw.Draw(edge)
    for i in range(40):
        y=int(i*512/40); color='#845431' if i%5==0 else '#b68356'
        g.line((0,y,1024,y), fill=color,width=5 if i%5==0 else 3)
        g.line((0,y+4,1024,y+4),fill='#fff3d0',width=4)
    save(edge, 'paper.jpg')

if __name__=='__main__':
    import sys
    prepare(Path(sys.argv[1] if len(sys.argv)>1 else os.environ.get('WORK','frames')) / 'maps')
