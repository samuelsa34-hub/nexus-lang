from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from pathlib import Path
import os,re
fonts=Path(os.environ.get("NX_FONTS","/usr/share/fonts/truetype/dejavu"))
for name,file in zip("RBM",["DejaVuSans","DejaVuSans-Bold","DejaVuSansMono"]):
    fm.registerFont(TTFont(name,str(fonts/(file+".ttf"))))
c=Canvas("docs/NEXUS.pdf",pagesize=(595,842),invariant=True)
c.setTitle("NEXUS / Manuel de programmation")
navy="#10243B"
mint="#76F2CE"
green="#006B60"
def rect(x,y,w,h,color):
    c.setFillColor(HexColor(color))
    c.rect(x,y,w,h,stroke=0,fill=1)
def label(x,y,s,size=10,font="R",color=navy):
    c.setFillColor(HexColor(color))
    c.setFont(font,size)
    assert x+fm.stringWidth(s,font,size)<580,s
    c.drawString(x,y,s)
pages=re.split("^# ",Path("docs/Manuel.md").read_text(),flags=re.M)[1:]
rect(0,0,595,842,navy)
label(44,782,"LANGAGE DE PROGRAMMATION      /      VERSION 0.1.0",10,"B",mint)
label(38,645,"NEXUS",86,"B","#ffffff")
label(45,597,"Manuel de programmation",26,"R","#ffffff")
label(46,554,"macOS   /   Windows   /   Linux   /   Navigateur",14,"R",mint)
for i,p in enumerate(pages,1):
    y=440-i*47
    rect(46,y+22,495,0.6,"#38516B")
    label(46,y,"0"+str(i),11,"M",mint)
    label(98,y,p.splitlines()[0],13,"B","#ffffff")
c.showPage()
for i,p in enumerate(pages,1):
    title,body=p.split("\n",1)
    c.bookmarkPage(str(i))
    c.addOutlineEntry(title,str(i))
    rect(0,832,595,10,green)
    label(44,788,"N E X U S    /    MANUEL     +     0.1.0",10,"B",green)
    label(509,788,"0"+str(i),13,"M",green)
    label(42,731,title,25,"B")
    y=693
    for part in re.split(r"(~~~\w+\n.*?\n~~~)",body,flags=re.S):
        if part.startswith("~~~"):
            lines=part.splitlines()[1:-1]
            rect(43,y-len(lines)*15-3,508,len(lines)*15+21,navy)
            for s in lines:
                label(55,y,s,9.3,"M",mint)
                y-=15
            y-=26
            continue
        for line in part.strip().splitlines():
            if not line:continue
            if line.startswith("## "):
                y-=9
                label(44,y,line[3:],15,"B",green)
                y-=24
                continue
            x=44
            for token in re.findall(r"\*\*.*?\*\*|\S+",line):
                font="B" if token.startswith("**") else "R"
                word=token.replace("**","")
                width=fm.stringWidth(word,font,10.6)
                if x+width>551:x=44;y-=16
                label(x,y,word,10.6,font)
                x+=width+3.3
            y-=29
    print(i,y)
    assert y>41
    rect(44,53,507,1,"#CCE0DE")
    label(44,31,"NEXUS   /   Guide pratique",9,"B",green)
    label(431,31,"samuelsa34-hub",9,"M")
    c.showPage()
c.save()
