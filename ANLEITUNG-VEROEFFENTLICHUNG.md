# STUDIO B: Website veröffentlichen und pflegen

Diese Anleitung führt ohne Programmierung durch die Veröffentlichung und die spätere Pflege. Der empfohlene Weg ist **GitHub + Netlify**:

- **GitHub** bewahrt die Website-Dateien auf und zeigt jede Änderung nachvollziehbar an.
- **Netlify** veröffentlicht die Website automatisch nach jeder gespeicherten Änderung.
- Das Kontaktformular ist bereits vorbereitet und wird von Netlify verarbeitet.

Planen Sie für die erste Veröffentlichung etwa 30–45 Minuten ein. Danach dauert eine Text- oder Projektänderung meist nur wenige Minuten.

## 1. Vorbereiten

Sie benötigen:

- ein kostenloses [GitHub-Konto](https://github.com/signup)
- ein kostenloses [Netlify-Konto](https://app.netlify.com/signup)
- den Ordner `studio-b-website` mit allen darin enthaltenen Dateien
- Ihre Studio-E-Mail-Adresse, Ihre Texte und möglichst optimierte Bilder

Wichtig: Den Ordner nicht umbenennen oder einzelne Unterordner herauslösen. Die Dateien `index.html`, `content`, `assets`, `admin` und `netlify.toml` müssen zusammenbleiben.

## 2. Website bei GitHub ablegen

Für die einmalige Einrichtung ist [GitHub Desktop](https://desktop.github.com/) der angenehmste Weg.

1. GitHub Desktop installieren und mit dem GitHub-Konto anmelden.
2. **File → Add local repository…** wählen.
3. Den Ordner `studio-b-website` auswählen.
4. Falls GitHub Desktop meldet, dass es noch kein Repository ist, **create a repository here instead** auswählen.
5. Als Namen zum Beispiel `studio-b-website` vergeben und auf **Create repository** klicken.
6. Unten links eine kurze erste Notiz eingeben, etwa `Erste Version der Website`, und auf **Commit to main** klicken.
7. Oben rechts auf **Publish repository** klicken. Die Sichtbarkeit kann auf **Keep this code private** stehen bleiben.

Danach liegen Ihre Website-Dateien sicher bei GitHub. GitHub Desktop wird später nur gebraucht, wenn Sie ganze Ordner oder viele große Mediendateien auf einmal hochladen möchten.

## 3. Bei Netlify veröffentlichen

1. Bei Netlify anmelden.
2. **Add new project → Import an existing Git repository** wählen.
3. **GitHub** auswählen und Netlify nur Zugriff auf das Repository `studio-b-website` geben.
4. Dieses Repository auswählen.
5. Die Einstellungen kontrollieren:
   - **Base directory:** leer lassen
   - **Build command:** leer lassen
   - **Publish directory:** `.`
6. Auf **Publish** klicken.

Nach kurzer Zeit zeigt Netlify eine Adresse wie `https://irgendein-name.netlify.app`. Das ist bereits Ihre öffentliche Website. Jede spätere Änderung, die Sie bei GitHub speichern, löst automatisch eine neue Veröffentlichung aus. [Netfly beschreibt diesen Git-basierten Veröffentlichungsablauf hier.](https://docs.netlify.com/start/quickstarts/deploy-from-repository/)

## 4. Unbedingt vor dem Start erledigen

### Eigene E-Mail-Adresse eintragen

1. Auf GitHub das Repository öffnen.
2. Die Datei `content/site.json` anklicken.
3. Auf das Stift-Symbol **Edit this file** klicken.
4. Bei `"email"` die Beispieladresse `hello@studiob.example` durch Ihre echte Adresse ersetzen.
5. Unten **Commit changes** klicken.

Warten Sie kurz, bis bei Netlify der neue Deploy als erfolgreich erscheint. Die E-Mail-Adresse ist dann auf der Kontaktseite und im Footer aktualisiert.

### Beispielprojekte ersetzen

In der Datei `content/projects.json` stehen die Projektkacheln. Sie können die fünf Beispiele zunächst anpassen oder nicht benötigte Einträge später löschen. Die genaue Pflege ist in Abschnitt 6 beschrieben.

## 5. Kontaktformular aktivieren und testen

Das Formular in `contact.html` ist fertig eingerichtet. Netlify muss die Formularerkennung nur einmal aktivieren:

1. In Ihrem Netlify-Projekt links **Forms** öffnen.
2. **Enable form detection** auswählen.
3. Danach links **Deploys** öffnen und einen neuen Deploy anstoßen (**Trigger deploy → Deploy site**). Dadurch liest Netlify das Formular in der veröffentlichten Website ein.
4. Nach dem erfolgreichen Deploy unter **Forms** prüfen, ob ein Formular mit dem Namen `contact` erscheint.
5. In der Website eine echte Testnachricht absenden.
6. Unter **Forms → Submission notifications** eine E-Mail-Benachrichtigung für neue Nachrichten hinzufügen und die Bestätigungs-E-Mail annehmen.

Neue Anfragen stehen immer auch im Bereich **Forms**. Die E-Mail-Benachrichtigung kann an eine Team-Adresse oder an eine bestätigte externe Adresse gesendet werden. Weitere Details enthält die offizielle [Anleitung zu Formularen](https://docs.netlify.com/manage/forms/setup/) und zu [E-Mail-Benachrichtigungen](https://docs.netlify.com/manage/forms/notifications/).

## 6. Texte, Bilder und Projekte pflegen

### Texte auf Home, About und Contact

Alle allgemeinen Texte liegen in **einer** Datei: `content/site.json`.

| Feld | Erscheint auf |
| --- | --- |
| `homeTitle` | große Überschrift auf Home |
| `homeIntro` | Einführungstext auf Home |
| `aboutText` | Absätze auf About |
| `services` | Liste „Fokus“ auf About |
| `approach` | Text „Arbeitsweise“ auf About |
| `email` | Kontaktseite und Footer |
| `location` | Kontaktseite |

So ändern Sie einen Text:

1. `content/site.json` bei GitHub öffnen und das Stift-Symbol klicken.
2. Nur den Text zwischen den Anführungszeichen ersetzen.
3. Kommas, Anführungszeichen und eckige Klammern unverändert lassen.
4. **Commit changes** klicken.
5. Auf Netlify kurz abwarten, bis der neue Deploy erfolgreich ist.

Bei `homeTitle` sind ein Zeilenumbruch (`<br />`) und kursiver Text (`<em>Wort</em>`) absichtlich erlaubt. Alle anderen Textfelder bitte als normalen Text belassen.

### Bild hochladen

1. Im GitHub-Repository den Ordner `assets/media` öffnen.
2. Falls noch nicht vorhanden, den Ordner `uploads` mit **Add file → Create new file** anlegen (Name: `uploads/.gitkeep`) und speichern. Alternativ wird er beim ersten Upload angelegt.
3. `assets/media/uploads` öffnen und **Add file → Upload files** wählen.
4. Das Bild auswählen und mit **Commit changes** hochladen.
5. Den Dateinamen notieren, zum Beispiel `mein-film.jpg`.

Empfehlung: Querformat-Bilder mit mindestens 1600 × 1100 Pixeln verwenden und vor dem Upload als JPG oder WebP optimieren. Sehr große Dateien machen jede Website langsamer.

### Neues Projekt anlegen

1. Zuerst das passende Bild wie oben beschrieben hochladen.
2. `content/projects.json` öffnen und bearbeiten.
3. Einen vollständigen vorhandenen Block – von einer öffnenden `{` bis zur passenden `}` – kopieren.
4. Den kopierten Block **vor** der schließenden `]` der Liste einfügen. Zwischen zwei Projekten steht ein Komma.
5. Titel, Kategorie, Jahr, Kurzbeschreibung und Bildpfad anpassen.

Dieser Block kann als Vorlage verwendet werden:

```json
{
  "title": "Titel des Projekts",
  "category": "Film",
  "year": "2026",
  "description": "Originalmusik und Sound Design für …",
  "featured": true,
  "mediaType": "image",
  "media": "assets/media/uploads/mein-film.jpg",
  "thumbnail": "assets/media/uploads/mein-film.jpg",
  "link": "https://beispiel.de/projekt"
}
```

Die Bedeutung der Felder:

- `title`: Name des Projekts
- `category`: Zum Beispiel `Film`, `Dokumentation`, `Theater`, `Podcast` oder `Audio Branding`; daraus entsteht automatisch der Filter auf Works.
- `year`: Produktions- oder Veröffentlichungsjahr
- `description`: ein kurzer Satz unter dem Titel
- `featured`: `true` zeigt das Projekt auf der Startseite; maximal drei auswählen
- `mediaType`: bei normalen Projektbildern immer `image`
- `media` und `thumbnail`: Pfad zum hochgeladenen Bild
- `link`: optionaler externer Link; leer lassen mit `""`, wenn es keinen gibt

### Audio- und Videoprojekte

Für Audio und Video ist ein Vorschaubild sinnvoll. Diese Seite zeigt die Vorschau als Kachel und verlinkt auf die veröffentlichte Arbeit:

1. Audio oder Video bei einem passenden Dienst veröffentlichen, zum Beispiel SoundCloud, Vimeo oder YouTube.
2. Ein Vorschaubild in `assets/media/uploads` hochladen.
3. Beim Projekt `mediaType` auf `audio` oder `video` setzen.
4. In `media` den Pfad zur hochgeladenen Audio-/Videodatei eintragen (optional für die Darstellung, aber zur Dokumentation sinnvoll).
5. In `thumbnail` den Pfad zum Vorschaubild eintragen.
6. In `link` die vollständige externe Adresse eintragen, beginnend mit `https://`.

So bleibt die eigene Website schnell und die Plattformen übernehmen das Abspielen.

## 7. Eigene Domain verbinden

Wenn Sie eine Domain wie `studiob.de` bereits besitzen:

1. In Netlify **Domain management → Add domain → Add a domain you already own** wählen.
2. Ihre Domain eingeben und hinzufügen.
3. In Netlify bei **Pending DNS verification** die für Ihre Domain angezeigten DNS-Werte öffnen.
4. Diese Werte beim Anbieter Ihrer Domain übernehmen.
5. Warten, bis Netlify die Verbindung bestätigt und HTTPS aktiviert.

Die exakten DNS-Werte kopieren Sie immer aus Netlify, weil sie für Ihre Domain individuell angezeigt werden. Die vollständige [Netlify-Domainanleitung](https://docs.netlify.com/manage/domains/configure-domains/bring-a-domain-to-netlify/) erklärt den Ablauf. DNS-Änderungen können einige Stunden benötigen.

## 8. Pflege im Alltag

Für eine normale Textänderung oder ein neues Bild:

1. Datei bei GitHub ändern bzw. hochladen.
2. **Commit changes** klicken.
3. Bei Netlify unter **Deploys** auf den grünen Erfolgsstatus warten.
4. Website einmal im privaten Browserfenster öffnen und prüfen.

Rückgängig machen: In GitHub die betreffende Datei öffnen, auf **History** gehen, eine frühere Version öffnen und sie wiederherstellen. So geht kein Text versehentlich verloren.

## Hinweis zum mitgelieferten Admin-Bereich

Der Ordner `admin` enthält eine vorbereitete Decap-CMS-Oberfläche. Die aktuelle Konfiguration nutzt Netlifys Git Gateway. Netlify führt diesen Dienst weiterhin für bestehende Websites, empfiehlt ihn aber **nicht mehr für neue Konfigurationen**. Für den Start ist die direkte Pflege über GitHub daher der empfohlenere, einfachere Weg.

Wenn eine klassische Redaktionsoberfläche ohne GitHub im Browser wichtig ist, sollte die CMS-Anbindung vor dem Livegang auf eine aktuelle Lösung umgestellt werden. Das lässt sich als nächster, separater Schritt sauber einrichten.

## Checkliste vor dem Launch

- [ ] Echte Studio-E-Mail-Adresse eingetragen
- [ ] Beispielprojekte und Platzhalter ersetzt oder gelöscht
- [ ] Kontaktformular aktiviert und testweise abgeschickt
- [ ] Benachrichtigung für neue Formularnachrichten eingerichtet
- [ ] Mobilansicht auf dem eigenen Smartphone geprüft
- [ ] Datenschutz/Impressum ergänzt, sofern erforderlich
- [ ] Eigene Domain verbunden
