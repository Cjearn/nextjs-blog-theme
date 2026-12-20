"""Erzeugt das Kleinunternehmer Rechnungs-Set (xlsx) – nur Formeln, keine Makros."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.chart import BarChart, Reference
from openpyxl.comments import Comment
from datetime import date
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "Kleinunternehmer_Rechnungs-Set.xlsx"
F = "Arial"
ACC = "1F4E79"          # dunkles Blau
INPUT = PatternFill("solid", fgColor="FFF2CC")   # Eingabefelder
HEAD = PatternFill("solid", fgColor=ACC)
LIGHT = PatternFill("solid", fgColor="EAF1F8")
thin = Side(style="thin", color="BFBFBF")
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
LINE = Border(bottom=Side(style="thin", color=ACC))
EUR = '#,##0.00 "€";-#,##0.00 "€";"–"'
DATE = "DD.MM.YYYY"
N = 200   # Zeilen für Kunden / Leistungen
R = 300   # Zeilen Rechnungsliste

def font(size=10, bold=False, color="000000", italic=False):
    return Font(name=F, size=size, bold=bold, color=color, italic=italic)

def title(ws, text, sub=None):
    ws["B2"] = text
    ws["B2"].font = font(16, True, ACC)
    if sub:
        ws["B3"] = sub
        ws["B3"].font = font(10, color="595959", italic=True)

def header(ws, row, cols, labels):
    for c, l in zip(cols, labels):
        cell = ws[f"{c}{row}"]
        cell.value = l
        cell.font = font(10, True, "FFFFFF")
        cell.fill = HEAD
        cell.alignment = Alignment(vertical="center", wrap_text=True)

def inp(cell, fmt=None):
    cell.fill = INPUT
    cell.border = BOX
    cell.font = font(10, color="0000FF")
    if fmt:
        cell.number_format = fmt

wb = Workbook()

# ---------------------------------------------------------------- Anleitung
a = wb.active
a.title = "Anleitung"
a.sheet_view.showGridLines = False
a.column_dimensions["A"].width = 3
a.column_dimensions["B"].width = 100
title(a, "Kleinunternehmer Rechnungs-Set", "Rechnungen, Angebote und Umsatzgrenzen nach § 19 UStG – für Excel und Google Sheets")
lines = [
    ("So startest du in 5 Minuten", True),
    ("1. Blatt »Einstellungen«: deine Firmendaten, Bankverbindung und Steuernummer eintragen. Sie erscheinen automatisch auf jeder Rechnung und jedem Angebot.", False),
    ("2. Blatt »Kunden«: deine Kunden eintragen (eine Zeile pro Kunde).", False),
    ("3. Blatt »Leistungen«: deine Leistungen oder Produkte mit Preis eintragen.", False),
    ("4. Blatt »Rechnung«: rechts neben der Rechnung den Kunden auswählen, Rechnungs-Nr. und Datum eintragen, dann in jeder Zeile die Art.-Nr. wählen und die Menge eintragen. Alles andere füllt sich selbst.", False),
    ("5. Rechnung als PDF speichern (Datei › Drucken › Als PDF speichern) und an den Kunden senden.", False),
    ("6. Die vier Werte aus dem Kasten »Für die Rechnungsliste« in die nächste freie Zeile im Blatt »Rechnungsliste« übertragen. Sobald der Kunde zahlt, das Zahlungsdatum eintragen.", False),
    ("7. Das »Dashboard« zeigt Umsatz pro Monat, offene und überfällige Rechnungen und wie nah du an den Grenzen der Kleinunternehmerregelung bist.", False),
    ("", False),
    ("Farben", True),
    ("Gelbe Felder mit blauer Schrift = hier eintragen. Alle anderen Felder rechnen automatisch – bitte nicht überschreiben.", False),
    ("Ausnahme: Für eine einmalige Position ohne Art.-Nr. kannst du in der Rechnung direkt über Bezeichnung und Einzelpreis schreiben.", False),
    ("", False),
    ("Beispieldaten", True),
    ("Alle Einträge mit »Muster« bzw. »Beispiel« sind Beispiele. Lösche sie, bevor du startest (Zellen markieren › Entf).", False),
    ("", False),
    ("Google Sheets", True),
    ("Datei in Google Drive hochladen › Öffnen mit Google Sheets › Datei › Als Google Sheets speichern. Alle Formeln und Auswahllisten funktionieren dort ebenfalls.", False),
    ("", False),
    ("Wichtiger Hinweis", True),
    ("Die Grenzen (25.000 € Vorjahr / 100.000 € laufendes Jahr, Stand 2025) und der Rechnungshinweis entsprechen § 19 UStG. Kleinunternehmer sind von der Pflicht befreit, E-Rechnungen auszustellen (§ 34a UStDV), müssen E-Rechnungen aber empfangen können. Die Grenzen kannst du im Blatt »Einstellungen« anpassen, falls sich das Gesetz ändert.", False),
    ("Das Dashboard rechnet mit dem Rechnungsdatum. Diese Vorlage ersetzt keine Steuerberatung – im Zweifel bitte bei Steuerberater oder Finanzamt nachfragen.", False),
]
for i, (t, b) in enumerate(lines, start=5):
    c = a[f"B{i}"]
    c.value = t
    c.font = font(12 if b else 10, b, ACC if b else "000000")
    c.alignment = Alignment(wrap_text=True, vertical="top")

# ---------------------------------------------------------------- Einstellungen
s = wb.create_sheet("Einstellungen")
s.sheet_view.showGridLines = False
s.column_dimensions["A"].width = 3
s.column_dimensions["B"].width = 34
s.column_dimensions["C"].width = 62
title(s, "Einstellungen", "Einmal ausfüllen – erscheint automatisch auf Rechnung und Angebot. Muster-Daten ersetzen.")
settings = [
    ("Firmenname", "Muster Design"),
    ("Inhaber/in", "Max Mustermann"),
    ("Straße und Hausnummer", "Musterstraße 1"),
    ("PLZ und Ort", "12345 Musterstadt"),
    ("Telefon", "0123 456789"),
    ("E-Mail", "hallo@muster-design.de"),
    ("Website", "www.muster-design.de"),
    ("Steuernummer", "12/345/67890"),
    ("USt-IdNr. (optional)", ""),
    ("Bank", "Musterbank"),
    ("IBAN", "DE89 3704 0044 0532 0130 00"),
    ("BIC", "COBADEFFXXX"),
    ("Zahlungsziel (Tage)", 14),
    ("Angebot gültig (Tage)", 30),
    ("Präfix Rechnungs-Nr.", "RE-"),
    ("Präfix Angebots-Nr.", "AN-"),
    ("Hinweis auf Rechnung und Angebot", "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet."),
    ("Umsatz im Vorjahr (€)", 18500),
    ("Grenze Vorjahr (€)", 25000),
    ("Grenze laufendes Jahr (€)", 100000),
    ("Warnung ab (Anteil der Vorjahresgrenze)", 0.8),
]
for i, (k, v) in enumerate(settings, start=5):
    s[f"B{i}"] = k
    s[f"B{i}"].font = font(10, True)
    c = s[f"C{i}"]
    c.value = v
    inp(c)
    c.alignment = Alignment(horizontal="left")
# Zeilen: 5 Firma,6 Inhaber,7 Straße,8 PLZ Ort,9 Tel,10 Mail,11 Web,12 StNr,13 USt-Id,14 Bank,15 IBAN,16 BIC,
# 17 Zahlungsziel,18 Angebot gültig,19 Präfix RE,20 Präfix AN,21 Hinweis,22 Vorjahr,23 Grenze VJ,24 Grenze lfd,25 Warnung
s["C22"].number_format = EUR
s["C23"].number_format = EUR
s["C24"].number_format = EUR
s["C25"].number_format = "0%"
s["C23"].comment = Comment("§ 19 Abs. 1 UStG, Fassung ab 01.01.2025: Gesamtumsatz im Vorjahr höchstens 25.000 €.", "Vorlage")
s["C24"].comment = Comment("§ 19 Abs. 1 UStG, Fassung ab 01.01.2025: Gesamtumsatz im laufenden Jahr höchstens 100.000 €. Wird die Grenze überschritten, endet die Regelung ab diesem Umsatz.", "Vorlage")
s["B27"] = "Der Hinweis in Zeile 21 ist bei Kleinunternehmern Pflicht. Die Grenzen in Zeile 23–24 entsprechen § 19 UStG (Stand 2025)."
s["B27"].font = font(9, color="595959", italic=True)
ST = "Einstellungen!$C$"

# ---------------------------------------------------------------- Kunden
k = wb.create_sheet("Kunden")
k.sheet_view.showGridLines = False
k.column_dimensions["A"].width = 3
for col, w in zip("BCDEFGHI", [11, 30, 22, 26, 8, 18, 28, 24]):
    k.column_dimensions[col].width = w
title(k, "Kunden", "Eine Zeile pro Kunde. Der Name in Spalte C erscheint in der Auswahlliste von Rechnung und Angebot.")
header(k, 4, "BCDEFGHI", ["Kunden-Nr.", "Firma / Name", "Ansprechpartner/in", "Straße", "PLZ", "Ort", "E-Mail", "Notiz"])
kunden = [
    ("K-001", "Bäckerei Sonnenschein", "Anna Weber", "Hauptstraße 12", "10115", "Berlin", "info@baeckerei-beispiel.de", "Beispiel"),
    ("K-002", "Praxis Dr. Lehmann", "Dr. Jan Lehmann", "Gartenweg 4", "80331", "München", "praxis@beispiel.de", "Beispiel"),
    ("K-003", "Lisa Hoffmann", "", "Am Markt 7", "50667", "Köln", "lisa@beispiel.de", "Beispiel"),
]
for r in range(5, 5 + N):
    for col in "BCDEFGHI":
        inp(k[f"{col}{r}"])
        k[f"{col}{r}"].number_format = "@"
for i, row in enumerate(kunden, start=5):
    for col, v in zip("BCDEFGHI", row):
        k[f"{col}{i}"] = v
k.freeze_panes = "B5"
KR = f"Kunden!$C$5:$C${4+N}"

# ---------------------------------------------------------------- Leistungen
l = wb.create_sheet("Leistungen")
l.sheet_view.showGridLines = False
l.column_dimensions["A"].width = 3
for col, w in zip("BCDE", [11, 46, 12, 16]):
    l.column_dimensions[col].width = w
title(l, "Leistungen", "Deine Leistungen und Produkte. Die Art.-Nr. wählst du in Rechnung und Angebot aus.")
header(l, 4, "BCDE", ["Art.-Nr.", "Bezeichnung", "Einheit", "Einzelpreis (€)"])
leist = [
    ("L-01", "Logo-Design inkl. 2 Korrekturschleifen", "Pauschal", 450),
    ("L-02", "Grafikdesign", "Stunde", 55),
    ("L-03", "Social-Media-Beitrag (Gestaltung)", "Stück", 35),
    ("L-04", "Visitenkarten-Layout", "Pauschal", 90),
]
for r in range(5, 5 + N):
    for col in "BCD":
        inp(l[f"{col}{r}"])
        l[f"{col}{r}"].number_format = "@"
    inp(l[f"E{r}"], EUR)
for i, row in enumerate(leist, start=5):
    for col, v in zip("BCDE", row):
        l[f"{col}{i}"] = v
l["B" + str(6 + N)] = "Beispiel-Leistungen – durch eigene ersetzen."
l["B" + str(6 + N)].font = font(9, color="595959", italic=True)
l.freeze_panes = "B5"
LA = f"Leistungen!$B$5:$B${4+N}"

def lk(col, ref):
    return f"Leistungen!${col}$5:${col}${4+N}"

def kd(col):
    return f"Kunden!${col}$5:${col}${4+N}"

# ---------------------------------------------------------------- Rechnung / Angebot
def docinp(cell, fmt=None):
    cell.font = font(10)
    if fmt:
        cell.number_format = fmt

def doc(name, is_invoice):
    d = wb.create_sheet(name)
    d.sheet_view.showGridLines = False
    widths = {"A": 2, "B": 6, "C": 10, "D": 40, "E": 9, "F": 11, "G": 16, "H": 16, "I": 3, "J": 3, "K": 44}
    for c, w in widths.items():
        d.column_dimensions[c].width = w
    # Absender
    d["B2"] = f"={ST}5"
    d["B2"].font = font(18, True, ACC)
    d["B3"] = f"={ST}7&\" · \"&{ST}8&\" · \"&{ST}10"
    d["B3"].font = font(9, color="595959")
    for c in "BCDEFGH":
        d[f"{c}4"].border = Border(bottom=Side(style="medium", color=ACC))
    d["B6"] = f"={ST}5&\" · \"&{ST}7&\" · \"&{ST}8"
    d["B6"].font = font(7, color="7F7F7F")
    # Empfänger (aus Auswahl K4)
    m = f"MATCH($K$4,{KR},0)"
    d["B7"] = "=IF($K$4=\"\",\"\",$K$4)"
    d["B8"] = f"=IFERROR(INDEX({kd('D')},{m})&\"\",\"\")"
    d["B9"] = f"=IFERROR(INDEX({kd('E')},{m})&\"\",\"\")"
    d["B10"] = f"=IFERROR(TRIM(INDEX({kd('F')},{m})&\" \"&INDEX({kd('G')},{m})),\"\")"
    for r in range(7, 11):
        d[f"B{r}"].font = font(11, r == 7)
    # Kopfdaten rechts
    if is_invoice:
        rows = [("Rechnungs-Nr.:", None), ("Rechnungsdatum:", DATE), ("Leistungsdatum:", DATE)]
    else:
        rows = [("Angebots-Nr.:", None), ("Datum:", DATE)]
    for i, (lab, fmt) in enumerate(rows, start=7):
        d[f"G{i}"] = lab
        d[f"G{i}"].font = font(10, True)
        d[f"G{i}"].alignment = Alignment(horizontal="right")
        docinp(d[f"H{i}"], fmt)
        d[f"H{i}"].alignment = Alignment(horizontal="right")
    nxt = 7 + len(rows)
    d[f"G{nxt}"] = "Kunden-Nr.:"
    d[f"H{nxt}"] = f"=IFERROR(INDEX({kd('B')},{m})&\"\",\"\")"
    d[f"G{nxt+1}"] = "Zahlbar bis:" if is_invoice else "Gültig bis:"
    d[f"H{nxt+1}"] = f"=IF(H8=\"\",\"\",H8+{ST}{17 if is_invoice else 18})"
    d[f"H{nxt+1}"].number_format = DATE
    for r in (nxt, nxt + 1):
        d[f"G{r}"].font = font(10, True)
        d[f"G{r}"].alignment = Alignment(horizontal="right")
        d[f"H{r}"].alignment = Alignment(horizontal="right")
        d[f"H{r}"].font = font(10)
    # Titel
    d["B13"] = f"=\"{'Rechnung' if is_invoice else 'Angebot'} \"&H7"
    d["B13"].font = font(16, True, ACC)
    d["B14"] = ("Vielen Dank für Ihren Auftrag. Ich berechne Ihnen folgende Leistungen:" if is_invoice
                else "Vielen Dank für Ihre Anfrage. Gerne biete ich Ihnen folgende Leistungen an:")
    d["B14"].font = font(10)
    # Positionen
    header(d, 16, "BCDEFGH", ["Pos.", "Art.-Nr.", "Bezeichnung", "Menge", "Einheit", "Einzelpreis", "Gesamt"])
    for c in "EGH":
        d[f"{c}16"].alignment = Alignment(horizontal="right", vertical="center")
    for c in "BF":
        d[f"{c}16"].alignment = Alignment(horizontal="center", vertical="center")
    for r in range(17, 27):
        mm = f"MATCH($C{r},{LA},0)"
        d[f"B{r}"] = f"=IF(AND(C{r}=\"\",D{r}=\"\"),\"\",ROW()-16)"
        docinp(d[f"C{r}"])
        d[f"D{r}"] = f"=IF($C{r}=\"\",\"\",IFERROR(INDEX({lk('C',0)},{mm})&\"\",\"\"))"
        docinp(d[f"E{r}"], "#,##0.##")
        d[f"F{r}"] = f"=IF($C{r}=\"\",\"\",IFERROR(INDEX({lk('D',0)},{mm})&\"\",\"\"))"
        d[f"G{r}"] = f"=IF($C{r}=\"\",\"\",IFERROR(INDEX({lk('E',0)},{mm}),\"\"))"
        d[f"H{r}"] = f"=IF(OR(E{r}=\"\",G{r}=\"\"),\"\",E{r}*G{r})"
        for c in "BCDEFGH":
            d[f"{c}{r}"].font = font(10)
            d[f"{c}{r}"].border = Border(bottom=thin)
        d[f"B{r}"].alignment = Alignment(horizontal="center", vertical="top")
        d[f"C{r}"].alignment = Alignment(horizontal="left", vertical="top")
        d[f"E{r}"].alignment = Alignment(horizontal="right", vertical="top")
        d[f"F{r}"].alignment = Alignment(horizontal="center", vertical="top")
        d[f"G{r}"].number_format = EUR
        d[f"H{r}"].number_format = EUR
        d[f"D{r}"].alignment = Alignment(wrap_text=True, vertical="top")
    dv = DataValidation(type="list", formula1=f"={LA}", allow_blank=True)
    d.add_data_validation(dv)
    dv.add("C17:C26")
    d["G28"] = "Gesamtbetrag"
    d["G28"].font = font(11, True)
    d["H28"] = "=SUM(H17:H26)"
    d["H28"].number_format = EUR
    d["H28"].font = font(11, True)
    d["H28"].border = Border(top=Side(style="thin", color=ACC), bottom=Side(style="double", color=ACC))
    d["B30"] = f"={ST}21"
    d["B30"].font = font(10, True)
    d["B31"] = ("Bitte überweisen Sie den Gesamtbetrag bis zum oben genannten Zahlungsdatum unter Angabe der Rechnungsnummer."
                if is_invoice else "Ich freue mich auf Ihren Auftrag. Das Angebot ist bis zum oben genannten Datum gültig.")
    d["B32"] = "Mit freundlichen Grüßen"
    d["B34"] = f"={ST}6"
    for r in (31, 32, 34):
        d[f"B{r}"].font = font(10)
    # Fußzeile
    for c in "BCDEFGH":
        d[f"{c}37"].border = Border(top=Side(style="thin", color=ACC))
    foot = {
        "B37": f"={ST}5", "B38": f"={ST}7", "B39": f"={ST}8", "B40": f"=\"Steuernummer: \"&{ST}12",
        "D37": f"=\"Tel. \"&{ST}9", "D38": f"={ST}10", "D39": f"={ST}11",
        "D40": f"=IF({ST}13=\"\",\"\",\"USt-IdNr.: \"&{ST}13)",
        "G37": f"={ST}14", "G38": f"=\"IBAN: \"&{ST}15", "G39": f"=\"BIC: \"&{ST}16",
    }
    for ref, f_ in foot.items():
        d[ref] = f_
        d[ref].font = font(8, color="595959")
    # Bedienfeld rechts (wird nicht gedruckt)
    d["K2"] = "Bedienfeld (wird nicht gedruckt)"
    d["K2"].font = font(11, True, ACC)
    d["K3"] = "▶ Kunde auswählen:"
    d["K3"].font = font(10, True)
    inp(d["K4"])
    d["K4"] = "Bäckerei Sonnenschein"
    dvk = DataValidation(type="list", formula1=f"={KR}", allow_blank=True)
    d.add_data_validation(dvk)
    dvk.add("K4")
    d["K6"] = "▶ Eintragen: Nummer und Datum (H7–H9), pro Zeile Art.-Nr. (Spalte C, Auswahlliste) und Menge (Spalte E). Alles andere füllt sich selbst."
    d["K6"].alignment = Alignment(wrap_text=True, vertical="top")
    d.row_dimensions[6].height = 42
    d["K6"].font = font(10, True)
    if is_invoice:
        d["K8"] = "Nächste freie Rechnungs-Nr. (Vorschlag):"
        d["K8"].font = font(10, True)
        d["K9"] = (f"={ST}19&YEAR(TODAY())&\"-\"&TEXT(COUNTIF(Rechnungsliste!$B$5:$B${4+R},"
                   f"{ST}19&YEAR(TODAY())&\"-*\")+1,\"000\")")
        d["K9"].font = font(11, True)
        d["K9"].fill = LIGHT
        d["K11"] = "Für die Rechnungsliste übertragen:"
        d["K11"].font = font(10, True)
        for r, (lab, f_, fmt) in enumerate([("Rechnungs-Nr.", "=H7", None), ("Datum", "=H8", DATE),
                                            ("Kunde", "=K4", None), ("Betrag", "=H28", EUR)], start=12):
            d[f"K{r}"] = f_
            d[f"K{r}"].fill = LIGHT
            d[f"K{r}"].font = font(10)
            if fmt:
                d[f"K{r}"].number_format = fmt
                d[f"K{r}"].alignment = Alignment(horizontal="left")
        d["K17"] = "Tipp: Die Rechnungsnummer muss fortlaufend und einmalig sein."
        d["K17"].font = font(9, color="595959", italic=True)
        # Beispiel
        d["H7"] = "RE-2026-007"
        d["H8"] = date(2026, 12, 18)
        d["H9"] = date(2026, 12, 15)
    else:
        d["K8"] = "Angebot angenommen? Kunde und Positionen im Blatt »Rechnung« genauso auswählen."
        d["K8"].font = font(9, color="595959", italic=True)
        d["K8"].alignment = Alignment(wrap_text=True)
        d["H7"] = "AN-2026-012"
        d["H8"] = date(2026, 12, 10)
    for r, (c, q) in enumerate([("L-01", 1), ("L-02", 4), ("L-03", 6)], start=17):
        d[f"C{r}"] = c
        d[f"E{r}"] = q
    d["K19"] = "Beispielwerte – einfach überschreiben."
    d["K19"].font = font(9, color="595959", italic=True)
    # Druck
    d.print_area = "B2:H40"
    d.page_setup.paperSize = d.PAPERSIZE_A4
    d.page_setup.orientation = "portrait"
    d.sheet_properties.pageSetUpPr.fitToPage = True
    d.page_setup.fitToWidth = 1
    d.page_setup.fitToHeight = 1
    d.page_margins.left = d.page_margins.right = 0.6
    d.page_margins.top = d.page_margins.bottom = 0.6
    return d

doc("Rechnung", True)
doc("Angebot", False)

# ---------------------------------------------------------------- Rechnungsliste
rl = wb.create_sheet("Rechnungsliste")
rl.sheet_view.showGridLines = False
rl.column_dimensions["A"].width = 3
for col, w in zip("BCDEFGHI", [16, 14, 30, 14, 14, 14, 13, 13]):
    rl.column_dimensions[col].width = w
title(rl, "Rechnungsliste", "Jede Rechnung eintragen. Sobald bezahlt: Zahlungsdatum eintragen – Status und Dashboard rechnen selbst.")
header(rl, 4, "BCDEFGHI", ["Rechnungs-Nr.", "Rechnungsdatum", "Kunde", "Betrag (€)", "Fällig am", "Bezahlt am", "Status", "Tage überfällig"])
for r in range(5, 5 + R):
    inp(rl[f"B{r}"]); rl[f"B{r}"].number_format = "@"
    inp(rl[f"C{r}"], DATE)
    inp(rl[f"D{r}"])
    inp(rl[f"E{r}"], EUR)
    rl[f"F{r}"] = f"=IF(C{r}=\"\",\"\",C{r}+{ST}17)"
    rl[f"F{r}"].number_format = DATE
    inp(rl[f"G{r}"], DATE)
    rl[f"H{r}"] = f"=IF(B{r}=\"\",\"\",IF(G{r}<>\"\",\"Bezahlt\",IF(TODAY()>F{r},\"Überfällig\",\"Offen\")))"
    rl[f"I{r}"] = f"=IF(H{r}=\"Überfällig\",TODAY()-F{r},\"\")"
    rl[f"I{r}"].number_format = "0"
    for c in "FHI":
        rl[f"{c}{r}"].font = font(10)
        rl[f"{c}{r}"].border = BOX
dvr = DataValidation(type="list", formula1=f"={KR}", allow_blank=True)
rl.add_data_validation(dvr)
dvr.add(f"D5:D{4+R}")
rng = f"H5:H{4+R}"
rl.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Bezahlt"'], fill=PatternFill("solid", fgColor="C6EFCE"), font=Font(name=F, color="006100", bold=True)))
rl.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Offen"'], fill=PatternFill("solid", fgColor="FFEB9C"), font=Font(name=F, color="9C5700", bold=True)))
rl.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Überfällig"'], fill=PatternFill("solid", fgColor="FFC7CE"), font=Font(name=F, color="9C0006", bold=True)))
beispiele = [
    ("RE-2026-001", date(2026, 2, 10), "Bäckerei Sonnenschein", 1350, date(2026, 2, 20)),
    ("RE-2026-002", date(2026, 3, 22), "Praxis Dr. Lehmann", 880, date(2026, 4, 2)),
    ("RE-2026-003", date(2026, 5, 5), "Lisa Hoffmann", 450, date(2026, 5, 12)),
    ("RE-2026-004", date(2026, 7, 14), "Bäckerei Sonnenschein", 2100, date(2026, 7, 30)),
    ("RE-2026-005", date(2026, 9, 3), "Praxis Dr. Lehmann", 1640, date(2026, 9, 15)),
    ("RE-2026-006", date(2026, 11, 20), "Lisa Hoffmann", 705, None),
    ("RE-2026-007", date(2026, 12, 18), "Bäckerei Sonnenschein", 880, None),
]
for i, (nr, dt, ku, be, bz) in enumerate(beispiele, start=5):
    rl[f"B{i}"], rl[f"C{i}"], rl[f"D{i}"], rl[f"E{i}"] = nr, dt, ku, be
    if bz:
        rl[f"G{i}"] = bz
rl.freeze_panes = "B5"

# ---------------------------------------------------------------- Dashboard
db = wb.create_sheet("Dashboard", 1)
db.sheet_view.showGridLines = False
db.column_dimensions["A"].width = 3
for col, w in zip("BCDEFG", [34, 18, 4, 16, 16, 30]):
    db.column_dimensions[col].width = w
title(db, "Dashboard", "Alles rechnet automatisch aus der Rechnungsliste.")
db["B5"] = "Jahr"
db["B5"].font = font(10, True)
db["C5"] = "=YEAR(TODAY())"
inp(db["C5"], "0")
db["C5"].comment = Comment("Automatisch das aktuelle Jahr. Für ein anderes Jahr einfach die Jahreszahl eintragen.", "Vorlage")
L5, L6 = f"Rechnungsliste!$C$5:$C${4+R}", f"Rechnungsliste!$E$5:$E${4+R}"
G5, H5 = f"Rechnungsliste!$G$5:$G${4+R}", f"Rechnungsliste!$H$5:$H${4+R}"
yr = f"(YEAR({L5})=$C$5)*({L5}<>\"\")"
kpis = [
    ("Umsatz im Jahr (nach Rechnungsdatum)", f"=SUMPRODUCT({yr}*{L6})", EUR),
    ("Davon bezahlt", f"=SUMPRODUCT({yr}*({G5}<>\"\")*{L6})", EUR),
    ("Offene Rechnungen (gesamt)", f"=SUMIFS({L6},{H5},\"Offen\")+SUMIFS({L6},{H5},\"Überfällig\")", EUR),
    ("Davon überfällig", f"=SUMIFS({L6},{H5},\"Überfällig\")", EUR),
    ("Anzahl überfälliger Rechnungen", f"=COUNTIF({H5},\"Überfällig\")", "0"),
    ("Anzahl Rechnungen im Jahr", f"=SUMPRODUCT({yr}*1)", "0"),
]
for i, (lab, f_, fmt) in enumerate(kpis, start=7):
    db[f"B{i}"] = lab
    db[f"B{i}"].font = font(10)
    db[f"C{i}"] = f_
    db[f"C{i}"].number_format = fmt
    db[f"C{i}"].font = font(12, True, ACC)
    db[f"B{i}"].border = db[f"C{i}"].border = Border(bottom=thin)
db.conditional_formatting.add("C10:C11", CellIsRule(operator="greaterThan", formula=["0"], font=Font(name=F, color="C00000", bold=True, size=12)))

db["B14"] = "Kleinunternehmerregelung (§ 19 UStG)"
db["B14"].font = font(12, True, ACC)
db["B15"] = "Umsatz Vorjahr (aus Einstellungen)"
db["C15"] = f"={ST}22"
db["B16"] = "Grenze Vorjahr"
db["C16"] = f"={ST}23"
db["B17"] = "Umsatz laufendes Jahr"
db["C17"] = "=C7"
db["B18"] = "Ausgeschöpft: 25.000-€-Grenze"
db["C18"] = f"=IF({ST}23=0,0,C17/{ST}23)"
db["E18"] = "=REPT(\"█\",ROUND(MIN(C18,1)*20,0))&REPT(\"░\",20-ROUND(MIN(C18,1)*20,0))"
db["B19"] = "Ausgeschöpft: 100.000-€-Grenze"
db["C19"] = f"=IF({ST}24=0,0,C17/{ST}24)"
db["E19"] = "=REPT(\"█\",ROUND(MIN(C19,1)*20,0))&REPT(\"░\",20-ROUND(MIN(C19,1)*20,0))"
db["B20"] = "Noch Luft bis 25.000 €"
db["C20"] = f"=MAX(0,{ST}23-C17)"
for r in (15, 16, 17, 20):
    db[f"C{r}"].number_format = EUR
for r in (18, 19):
    db[f"C{r}"].number_format = "0%"
    db[f"E{r}"].font = Font(name="Consolas", size=10, color=ACC)
for r in range(15, 21):
    db[f"B{r}"].font = font(10)
    db[f"C{r}"].font = font(10, True)
db["B22"] = "Status"
db["B22"].font = font(10, True)
db["C22"] = (f"=IF({ST}22>{ST}23,\"Vorjahresumsatz über der Grenze: Die Kleinunternehmerregelung gilt dieses Jahr nicht.\","
             f"IF(C17>{ST}24,\"Über der Grenze für das laufende Jahr: Die Regelung endet ab diesem Umsatz. Bitte Steuerberatung einholen.\","
             f"IF(C17>{ST}23,\"Über 25.000 € in diesem Jahr: Ab dem nächsten Jahr gilt die Kleinunternehmerregelung nicht mehr.\","
             f"IF(C17>={ST}25*{ST}23,\"Achtung: Du näherst dich der 25.000-€-Grenze.\",\"Alles im grünen Bereich.\"))))")
db.merge_cells("C22:G23")
db["C22"].alignment = Alignment(wrap_text=True, vertical="top")
db["C22"].font = font(11, True)
db.conditional_formatting.add("C22", FormulaRule(formula=['LEFT($C$22,5)="Alles"'], fill=PatternFill("solid", fgColor="C6EFCE"), font=Font(name=F, color="006100", bold=True, size=11)))
db.conditional_formatting.add("C22", FormulaRule(formula=['LEFT($C$22,5)="Achtu"'], fill=PatternFill("solid", fgColor="FFEB9C"), font=Font(name=F, color="9C5700", bold=True, size=11)))
db.conditional_formatting.add("C22", FormulaRule(formula=['AND(LEFT($C$22,5)<>"Alles",LEFT($C$22,5)<>"Achtu")'], fill=PatternFill("solid", fgColor="FFC7CE"), font=Font(name=F, color="9C0006", bold=True, size=11)))

db["B26"] = "Umsatz pro Monat"
db["B26"].font = font(12, True, ACC)
header(db, 27, "BC", ["Monat", "Umsatz"])
monate = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]
for i, mo in enumerate(monate, start=1):
    r = 27 + i
    db[f"B{r}"] = mo
    db[f"C{r}"] = f"=SUMPRODUCT({yr}*(MONTH({L5})={i})*{L6})"
    db[f"C{r}"].number_format = EUR
    db[f"B{r}"].font = db[f"C{r}"].font = font(10)
    db[f"B{r}"].border = db[f"C{r}"].border = Border(bottom=thin)
db["B40"] = "Summe"
db["C40"] = "=SUM(C28:C39)"
db["C40"].number_format = EUR
db["B40"].font = db["C40"].font = font(10, True)
ch = BarChart()
ch.type = "col"
ch.title = "Umsatz pro Monat"
ch.style = 10
ch.add_data(Reference(db, min_col=3, min_row=27, max_row=39), titles_from_data=True)
ch.set_categories(Reference(db, min_col=2, min_row=28, max_row=39))
ch.legend = None
ch.roundedCorners = False
ch.title.overlay = False
ch.x_axis.delete = False
ch.y_axis.delete = False
ch.y_axis.numFmt = '#,##0 "€"'
ch.y_axis.majorGridlines = None
ch.series[0].graphicalProperties.solidFill = ACC
ch.height, ch.width = 8, 15
db.add_chart(ch, "E26")

db.page_setup.orientation = "landscape"
db.page_setup.paperSize = db.PAPERSIZE_A4
db.sheet_properties.pageSetUpPr.fitToPage = True
db.page_setup.fitToWidth = 1
db.page_setup.fitToHeight = 1
db.print_area = "B2:K41"
for ws_ in (rl, k, l):
    ws_.page_setup.orientation = "landscape"
    ws_.sheet_properties.pageSetUpPr.fitToPage = True
    ws_.page_setup.fitToWidth = 1
    ws_.page_setup.fitToHeight = 0
    ws_.print_title_rows = "4:4"

# Blattfarben
for ws, col in [(wb["Anleitung"], "7F7F7F"), (db, ACC), (wb["Rechnung"], "2E75B6"), (wb["Angebot"], "2E75B6"),
                (rl, "2E75B6"), (k, "BF9000"), (l, "BF9000"), (s, "BF9000")]:
    ws.sheet_properties.tabColor = col
wb._sheets = [wb["Anleitung"], db, wb["Rechnung"], wb["Angebot"], rl, k, l, s]
wb.active = 0
wb.save(OUT)
print("saved", OUT)
