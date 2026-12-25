# Bilgisayarın İçinde

Bir Windows bilgisayarın gerçekte nasıl çalıştığını yaparak öğreten, tarayıcıda çalışan 3D bir oyun. Güç düğmesinden başlar, malware analiziyle biter.

## Oynamak

`index.html` dosyasına çift tıkla. Kurulum ve internet gerekmez. Bütün bölümleri açık görmek için adresin sonuna `?hepsi` ekle.

## Dil / Language

Ana menüdeki **Dil / Language** düğmesinden Türkçe ya da İngilizce seçilir. İngilizce bölümler `js/bolumler/en/` altındadır. Bir bölümü değiştirince iki dosyayı da güncelle: `test/calistir.sh` kodlarının aynı olduğunu denetler.

*The game is available in English: use the **Dil / Language** button in the main menu, or add `?lang=en` to the address.*

## Bölümler

19 bölüm: güç ve açılış, bit ve mantık, CPU, RAM, stack ve heap, kernel, process, thread, sanal bellek, driver, depolama, dosya sistemi ve registry, GPU, ağ, RF, RF güvenliği, son arıza ve malware analizi. Tam liste: [PLAN.md](PLAN.md)

## Doğruluk

Bilgilerin kaynakları ve **kaynağa bakılmadan yazılanlar** [KAYNAKLAR.md](KAYNAKLAR.md) dosyasında ayrı ayrı yazılıdır. Örnek adresler, cihazlar ve olaylar kurgudur. Hesaplanan her şey `test/` altında test edilir (macOS):

```bash
test/calistir.sh
```

## Güvenlik bölümleri

RF Güvenliği ve Malware Analizi savunma amaçlıdır. Çalışan zararlı kod ya da gerçek cihazlara yönelik saldırı tarifi içermez.

## Kullanılan kütüphane

[Three.js](https://threejs.org) r159, MIT lisansı (`lib/three.min.js`).
