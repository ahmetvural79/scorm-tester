# SCORM Tester

Tarayıcıda çalışan, **sıfır-backend** bir SCORM test oynatıcısı. Bir SCORM `.zip`
paketini sürükle-bırak ile yükle; paket, gerçek bir LMS'teymiş gibi çalışır ve
yan panelden **tamamlanma tetikleyicilerini, sayfa kilitlerini (resume/bookmark) ve
tüm SCORM API çağrılarını** canlı izlersin.

Articulate Storyline çıktıları (SCORM 1.2) ve genel **SCORM 1.2 / 2004** paketleri desteklenir.

## Neden

Storyline'da kurulan "kısıtlı gezinme / sayfa kilidi" ve "tamamlanınca işaretle"
ayarlarının paket çıktısında gerçekten çalışıp çalışmadığını, içeriği bir LMS'e
yüklemeden doğrulamak için. Her şey kullanıcının tarayıcısında olur — **dosya hiçbir
sunucuya yüklenmez**, bu yüzden Netlify gibi statik bir host'ta da storage gerektirmez.

## Ne gösterir

- **Bağlantı durumu** — `LMSInitialize` / `LMSFinish` (2004: `Initialize` / `Terminate`).
- **Tamamlanma** — `lesson_status` / `completion_status` + `success_status`; tamamlanma
  tetiklendiği an günlüğe `✓ TAMAMLANMA TETİKLENDİ` düşer ve rozet yeşile döner.
- **Puan** — `score.raw` / `score.scaled`.
- **Veri modeli (cmi)** — bookmark (`lesson_location` / `location`), `suspend_data`,
  `entry`, `session_time`, `total_time` — her değişiklikte vurgulanır.
- **SCORM çağrı günlüğü** — her `SetValue` / `Commit` / `GetValue` (GetValue'lar
  varsayılan gizli, bir tıkla açılır).

## Sayfa kilidi / resume testi

"**Kaldığı yerden devam**" açıkken paket, her `Commit`'te ilerlemesini (bookmark +
`suspend_data`) tarayıcının `localStorage`'ına yazar. Sayfayı yenilediğinde veya
**↻ Yenile** dediğinde LMS `entry=resume` sunar; Storyline "kaldığın yerden devam
et?" diye sorar. Böylece sayfa kilitlerinin ve bookmark'ın gerçekten korunduğunu
görürsün. **⟲ İlerlemeyi sıfırla** kaydı siler, sıfırdan başlatır.

## Çalıştırma (yerel)

Servis çalışanı ve paket oynatımı `http://localhost` (veya `https`) gerektirir —
`file://` üzerinden **çalışmaz**.

```bash
# bu klasörde:
python3 -m http.server 8000
# sonra:  http://localhost:8000/
```

macOS'ta `serve.command` dosyasına çift tıklamak da yeter.

Tarayıcı: güncel Chrome/Edge ya da Safari 16.4+ (yerel `DecompressionStream` için).

## Netlify'a yükleme

Statik site; derleme adımı yok. Repoyu Netlify'a bağla — `netlify.toml` zaten
publish dizinini ve servis-çalışanı header'larını ayarlar. Tek gereken: repoyu
Netlify'da "Import from Git" ile seçmek.

## İçerik

| Dosya | Görev |
|-------|-------|
| `index.html` | Tüm uygulama — ZIP okuma, manifest ayrıştırma, LMS API, denetçi paneli. |
| `sw.js` | Servis çalışanı — paketi Cache Storage'tan `/__scormview__/` altında servis eder. |
| `scorm-again.min.js` | [jcputney/scorm-again](https://github.com/jcputney/scorm-again) SCORM 1.2/2004 çalışma-zamanı. |
| `netlify.toml` | Statik host + header ayarları. |
| `serve.command` | macOS yerel sunucu kısayolu. |

Hiçbir harici bağımlılık yoktur; hiçbir veri dışarı gönderilmez.
