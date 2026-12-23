"""Generate the printable A4 coloring book (requires Pillow and reportlab)."""
from pathlib import Path
import subprocess
import json
from PIL import Image
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

root = Path(__file__).resolve().parent
js = "const fs=require('fs'),vm=require('vm'),s=fs.readFileSync('dist/app.js','utf8');console.log(JSON.stringify(vm.runInNewContext(s.slice(s.indexOf('const H='),s.indexOf('function escapeHtml'))+'\\nstories').map(x=>[x.id,x.name])));"
stories = json.loads(subprocess.check_output(["node", "-e", js], cwd=root, text=True))
assert len(stories) == 52 and len(set(x[0] for x in stories)) == 52, "Story list invalid." 
out = root / "Wunderwelt_Ausmalbuch_A4.pdf"
w, h = landscape(A4)
pdf = canvas.Canvas(str(out), pagesize=(w, h), pageCompression=1)
pdf.setTitle("Gottes kleine Wunderwelt - Ausmalbuch")
pdf.setAuthor("Gottes kleine Wunderwelt")
for story_id, title in stories:
    # The border is deliberately generous for printers without borderless printing.
    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawCentredString(w/2, h-16*mm, title)
    image = Image.open(root / "src/coloring-images" / (story_id + ".png")).convert("1")
    iw, ih = image.size
    scale = min((w-20*mm)/iw, (h-35*mm)/ih)
    dw, dh = iw*scale, ih*scale
    pdf.drawInlineImage(image, (w-dw)/2, 10*mm+(h-35*mm-dh)/2, dw, dh)
    pdf.showPage()
pdf.save()
print(out, out.stat().st_size, "bytes")
