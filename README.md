# kamranaghayev.co – Portfolio

Statische Website (nur HTML + CSS, kein WordPress, kein Build-Schritt) für GitHub Pages.

## Aufbau

```
index.html                     Startseite
css/style.css                  Ein Stylesheet für alle Seiten (Farben/Schriften oben in :root)
js/card-video.js               Spielt Vorschau-Videos auf Projektkarten beim Hover ab
<projekt>/index.html           Je ein Ordner pro Projekt – gleiche Adressen wie auf der alten Seite,
                               damit Links aus LinkedIn/CV weiter funktionieren
research-interest/ …           Unterseiten aus "About"
images/                        Bilder und Videos: projects/ = Karten der Startseite,
                               <projekt>/ = Bilder der jeweiligen Projektseite
assets/                        Hier kommt dein CV hinein
404.html                       Seite für falsche Adressen
CNAME                          Deine Domain für GitHub Pages
favicon.svg                    Tab-Icon "KA"
```

## CV aktualisieren

Der CV liegt in `assets/Kamran_Agayev_Resume.pdf`; alle CV-Buttons verlinken auf genau diesen Namen.
Für eine neue Fassung die Datei einfach unter demselben Namen ersetzen.

## Vorschaubild beim Teilen (LinkedIn, WhatsApp …)

- Startseite und Theorie-, Research- und Leadership-Seiten zeigen `images/og-image.jpg`
  (1200×630 px: Foto, Name, Berufszeile). Zum Austauschen einfach unter demselben Namen ersetzen.
- Projektseiten zeigen ihr Kartenbild aus `images/projects/<seitenname>.jpg`.
- Die Vorschau funktioniert erst, wenn die Seite online ist. Nach einer Änderung zeigt LinkedIn
  noch eine Weile das alte Bild; der LinkedIn Post Inspector lädt es neu.

Alle Bilder und Videos aus WordPress sind schon eingebaut (verkleinert auf max. 1600 px), auch
Profilbild und Laborfoto der Startseite. Die Originale liegen weiter im Ordner `uploads/` neben
diesem Ordner.

## Bilder austauschen oder hinzufügen

- **Profilbild:** `images/profile.jpg` ersetzen (quadratisch, Gesicht mittig, z. B. 480×480 px – der
  Rand wird rund abgeschnitten).
- **Laborfoto:** `images/lab.jpg` ersetzen (Querformat 4:3, z. B. 1200×900 px).
- **Karte auf der Startseite:** `images/projects/<projekt>.jpg` ersetzen (Querformat 16:9, z. B.
  960×540 px). Der Dateiname bleibt gleich, also nichts im HTML ändern.
- **Hover-Video auf einer Karte** (wie bei AeroStabilize): kurzen, stummen Clip (5–10 s, 960×540,
  möglichst unter 1 MB) als `images/projects/<projekt>.mp4` ablegen und in `index.html` direkt hinter das
  `<img class="card__img" …>` der Karte setzen:
  `<video class="card__video" src="images/projects/<projekt>.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`.
  Das Standbild (`.jpg`) sollte das erste Bild des Clips sein. Abgespielt wird per `js/card-video.js`.
- **Bild in einer Projektseite:** Datei in `images/<projekt>/` legen und an der gewünschten Stelle in
  `<projekt>/index.html` einfügen:

  ```html
  <figure class="figure"><img src="../images/<projekt>/foto.jpg" alt="Was zu sehen ist" loading="lazy"><figcaption>Bildunterschrift</figcaption></figure>
  ```

  Zwei Bilder nebeneinander: beide `<figure>` in `<div class="fig-grid">…</div>` setzen.
- **Video:** `<video src="../images/<projekt>/clip.mp4" controls preload="metadata" playsinline></video>`
  in eine `<figure class="figure">`. Videos möglichst unter 20 MB halten (GitHub erlaubt max. 100 MB
  pro Datei, beim Hochladen über die Webseite 25 MB).
- Tipp: Fotos vorher auf ca. 1600 px Breite verkleinern, unter 300 KB (z. B. mit squoosh.app).

## Neues Projekt hinzufügen

1. Einen Projektordner kopieren, z. B. `aerostabilize/` → `mein-projekt/`, Texte anpassen.
2. In `index.html` eine `<a class="card">…</a>`-Karte kopieren und Link, Bild und Text ändern.
3. Die Zahl "08 PROJECTS" oben in der Projektliste anpassen.

## Lokal ansehen

Doppelklick auf `index.html` funktioniert, aber Links in Unterordner öffnen dann nur Ordner.
Besser einen kleinen Server starten (im Ordner dieser Datei):

```powershell
python -m http.server 8000
```

Dann <http://localhost:8000> öffnen.

Zeigt der Browser trotz Änderungen den alten Stand (gespeicherte Dateien eines früheren Projekts auf
demselben Port), einen anderen Port nehmen, z. B. `python -m http.server 8123` →
<http://localhost:8123>, und mit **Strg + F5** neu laden.

## Auf GitHub Pages veröffentlichen

1. Auf GitHub ein neues **öffentliches** Repository anlegen, z. B. `portfolio`.
2. Alle Dateien dieses Ordners hochladen (Web: *Add file → Upload files*, oder per Git).
3. Im Repository: **Settings → Pages → Build and deployment**:
   *Source* = "Deploy from a branch", *Branch* = `main`, Ordner `/ (root)` → **Save**.
4. Unter **Custom domain** `kamranaghayev.co` eintragen (die Datei `CNAME` macht das schon) → **Save**.
5. Bei deinem **Domain-Anbieter** die DNS-Einträge ändern (alte Einträge zum bisherigen Hoster löschen):

   | Typ   | Name  | Wert                  |
   |-------|-------|-----------------------|
   | A     | @     | 185.199.108.153       |
   | A     | @     | 185.199.109.153       |
   | A     | @     | 185.199.110.153       |
   | A     | @     | 185.199.111.153       |
   | CNAME | www   | kamr1n9.github.io     |

   Falls die Domain gerade die Nameserver des alten Hosters nutzt, zuerst beim Registrar auf
   dessen eigene Nameserver (oder Cloudflare) umstellen, sonst greifen die Einträge nicht.
6. Nach dem DNS-Update (wenige Minuten bis 24 h) in **Settings → Pages** "Enforce HTTPS" aktivieren.

Erst wenn die neue Seite läuft, das alte WordPress-Hosting kündigen.
