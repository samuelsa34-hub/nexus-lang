"""Generate the printable technical walkthrough from the offline examples."""
import os,subprocess,json
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
fonts=Path(os.environ.get("NX_FONTS","/usr/share/fonts/truetype/dejavu"))
for name,file in zip("RBM",["DejaVuSans","DejaVuSans-Bold","DejaVuSansMono"]):
    fm.registerFont(TTFont(name,str(fonts/(file+".ttf"))))
source=Path("docs/Presentation.html").read_text().split("<script>")[1].split("const el=id=>")[0]
source+='''
for(const item of slides){
 const lines=[];
 if(item[2])execute(compile(item[2]),{print:x=>lines.push(x),os:()=>"Web",arch:()=>"navigateur"});
 item[4]=lines.join(" ");
}
console.log(JSON.stringify(slides));
'''
slides=json.loads(subprocess.check_output(["node"],input=source.encode()))
c=Canvas("docs/Presentation.pdf",pagesize=(960,540),invariant=True)
c.setTitle("NEXUS / Du premier calcul à la V1")
for k,(title,body,code,cmd,result) in enumerate(slides,1):
    dark=k in [1,5,9,12]
    ink="#11263d" if not dark else "#ffffff"
    accent="#00715d" if not dark else "#83EDCD"
    if dark:
        c.setFillColor(HexColor("#11263d"))
        c.rect(0,0,960,540,fill=1,stroke=0)
    def line(s,y,font,size,color,x=55):
        assert fm.stringWidth(s,font,size)+x<937,(k,s)
        c.setFillColor(HexColor(color))
        c.setFont(font,size)
        c.drawString(x,y,s)
    line("N E X U S     /     0.2.0",490,"B",13,accent)
    line(f"{k:02} / 12",490,"M",13,accent,840)
    line(title,408,"B",min(44,845/fm.stringWidth(title,"B",1)),ink)
    row=""
    y=350
    for word in body.split():
        trial=(row+" "+word).strip()
        if fm.stringWidth(trial,"R",20)>838:
            line(row,y,"R",20,ink)
            y-=30
            row=word
        else:row=trial
    line(row,y,"R",20,ink)
    y-=60
    for s in (code or cmd).splitlines():
        line(s,y,"M",18,accent)
        y-=25
    if result:
        assert y>=60
        line("Résultat attendu",54,"B",15,ink)
        line(result,54,"M",18,accent,235)
    c.showPage()
c.save()
