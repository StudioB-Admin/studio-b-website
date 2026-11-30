# STUDIO B Website

Eine reduzierte, responsive Website für Musik und Sound Design. Die Seite ist bewusst ohne Framework gebaut: Sie lädt schnell, besteht aus normalen HTML/CSS/JavaScript-Dateien und kann über eine überschaubare Inhaltsverwaltung gepflegt werden.

## Lokal ansehen

Die Website darf nicht per Doppelklick (`file://`) geöffnet werden, weil das Portfolio seine Inhalte aus JSON-Dateien lädt. Im Website-Ordner einen lokalen Server starten:

```bash
python3 -m http.server 8000
```

Dann [http://localhost:8000](http://localhost:8000) aufrufen. Beenden mit `Ctrl + C`.

## Inhalte bearbeiten – zwei Wege

Die ausführliche, nicht-technische Anleitung steht in [ANLEITUNG-VEROEFFENTLICHUNG.md](ANLEITUNG-VEROEFFENTLICHUNG.md). Für neue Websites ist die Pflege der zwei Inhaltsdateien direkt über GitHub der empfehlenswerte Weg.

### Option: Bearbeitungsoberfläche über Netlify

Damit kann das Studio Texte schreiben, Projekte anlegen und Bilder/Audio/Video hochladen, ohne Dateien per Hand zu bearbeiten. Die aktuelle Einrichtung nutzt jedoch Netlifys Git Gateway, das Netlify für neue Konfigurationen nicht mehr empfiehlt. Deshalb ist die direkte Bearbeitung über GitHub für dieses neue Projekt die bessere Wahl.

1. Den gesamten Website-Ordner in ein neues GitHub-Repository legen.
2. Das Repository bei [Netlify](https://www.netlify.com/) importieren. Keine Build-Einstellungen ändern: Der veröffentlichte Ordner ist bereits mit `.` hinterlegt.
3. In Netlify **Identity** aktivieren und eine Einladung für die Person senden, die Inhalte pflegen soll.
4. Unter **Identity → Services** den Dienst **Git Gateway** aktivieren.
5. Anschließend `https://IHRE-DOMAIN/admin/` öffnen und sich anmelden.

Die Oberfläche enthält genau zwei Bereiche:

- **Texte & Kontaktdaten**: Einleitung auf der Startseite, About-Absätze, Leistungen, E-Mail und Standort.
- **Portfolio-Projekte**: Projekte hinzufügen, umsortieren oder entfernen. Für jede Arbeit Titel, Kategorie, Jahr, Kurztext, Datei, Vorschaubild und Link eintragen. Die ersten drei als „Auf der Startseite zeigen“ markierten Projekte erscheinen dort.

Bei **Bild** wird die hochgeladene Datei in der Kachel gezeigt. Bei **Video** oder **Audio** wird das Vorschaubild als Kachel gezeigt; in „Projekt-Link“ kann die veröffentlichte Vimeo-, YouTube-, SoundCloud- oder Projektadresse stehen. Das hält die Seite schnell und erlaubt trotzdem jede Art von Medienprojekt. Für Vorschaubilder funktionieren Querformat-Bilder ab etwa 1600 × 1100 px am besten.

> Hinweis: Das CMS speichert Änderungen im GitHub-Repository. Netlify veröffentlicht sie danach automatisch, meist innerhalb weniger Minuten.

### Alternative: Dateien direkt bearbeiten

Ohne Netlify-CMS befinden sich alle redaktionellen Inhalte an zwei klaren Stellen:

- `content/site.json` für Home, About und Kontaktdaten
- `content/projects.json` für die Projektkacheln

Neue Bild-, Audio- oder Videodateien können in `assets/media/uploads/` liegen. Den passenden Pfad anschließend im jeweiligen Projekt unter `media` und – bei Audio/Video – zusätzlich unter `thumbnail` eintragen. Am einfachsten ist es, einen bestehenden Projektblock zu kopieren und anzupassen. Nach dem Speichern die Dateien erneut hochladen/veröffentlichen.

## Kontaktformular

Das Formular ist als Netlify-Formular eingerichtet. Beim ersten Netlify-Deployment erkennt Netlify es automatisch. Nachrichten erscheinen anschließend im Netlify-Bereich **Forms** und können dort per E-Mail-Benachrichtigung weitergeleitet werden.

Für eine andere Veröffentlichung (z. B. eigener Webspace) ist eine Formularintegration nötig. Übliche schlanke Alternativen sind Formspree, Basin oder ein eigener Mail-Endpunkt; dafür das `action`-Attribut des `<form>` in `contact.html` setzen und die `data-netlify`-Attribute entfernen.

## Gestaltung und Technik

- Das Schriftlogo „STUDIO B“ ist als Text umgesetzt und bleibt dadurch in jeder Größe gestochen scharf.
- Die Beispielkacheln nutzen abstrakte Platzhaltergrafiken. Sie können im CMS oder in `content/projects.json` ersetzt werden.
- Die gelbgrüne Akzentfarbe und die reduzierte Typografie sind zentral in `assets/css/style.css` definiert.
- Navigation, mobile Menüführung und Portfolio-Filter werden in `assets/js/main.js` gesteuert.

## Vor der Veröffentlichung

1. `hello@studiob.example` in **Texte & Kontaktdaten** durch die echte E-Mail-Adresse ersetzen.
2. Beispielprojekte und Platzhaltergrafiken ersetzen oder löschen.
3. Eigene Domain in Netlify verbinden und eine kurze Testnachricht über das Kontaktformular senden.
