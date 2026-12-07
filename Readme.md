# WP Manual Translator

[English](#english) | [Italiano](#italiano)

## English

A browser-based tool for exporting WordPress posts as JSON and importing translated content through the WordPress REST API. It supports a manual translation workflow: translate the exported file yourself or with an external tool, then review and import it into WordPress.

### How it works

1. Start a local web server in this folder, for example `python3 -m http.server 8080`, and open `http://localhost:8080/wp-manual-translator.html`.
2. Enter the WordPress site URL, username and application password, then fetch the source post by ID.
3. Download the JSON file and translate its content externally, preserving the JSON structure and `_meta` values.
4. Choose a target language and upload the translated JSON. To update an existing translated post, enter its ID; leave it blank to create a new post.
5. Choose draft, published or private status and submit the translation. The tool attempts to link it to the source post using Polylang and reports if manual linking is needed.

### Requirements and limitations

- A WordPress site with REST API access and an account authorized to read and create or edit posts. Use an application password and HTTPS.
- The site must permit requests from the page's origin; browser cross-origin restrictions may require server configuration.
- Polylang integration is intended for linking translations; the linking request may fail and require manual linking.
- The source language is currently assumed to be English. Target languages are defined in the interface.
- Translation is performed outside the tool. Review the translated content and HTML before publishing.
- SEO title and description are included in the exported JSON where available, but are not submitted when importing a translation.
- The interface is currently in Spanish. Credentials are entered at runtime; do not add them to source files or commit them to Git.

### Technologies

HTML, CSS, JavaScript, WordPress REST API and Polylang.

---

## Italiano

Strumento web per esportare articoli WordPress in formato JSON e importare contenuti tradotti tramite la REST API di WordPress. Il flusso di traduzione è manuale: il file esportato può essere tradotto direttamente o con uno strumento esterno, quindi controllato e importato in WordPress.

### Come funziona

1. Avvia un server web locale in questa cartella, ad esempio con `python3 -m http.server 8080`, e apri `http://localhost:8080/wp-manual-translator.html`.
2. Inserisci URL del sito WordPress, nome utente e password per le applicazioni, quindi recupera l'articolo originale tramite il suo ID.
3. Scarica il file JSON e traducine il contenuto esternamente, mantenendo la struttura JSON e i valori `_meta`.
4. Seleziona la lingua di destinazione e carica il JSON tradotto. Per aggiornare un articolo tradotto esistente, inserisci il suo ID; lascia il campo vuoto per crearne uno nuovo.
5. Scegli lo stato bozza, pubblicato o privato e invia la traduzione. Lo strumento tenta di collegarla all'articolo originale tramite Polylang e segnala se è necessario effettuare il collegamento manualmente.

### Requisiti e limitazioni

- Un sito WordPress con accesso alla REST API e un account autorizzato a leggere, creare o modificare articoli. Usa una password per le applicazioni e HTTPS.
- Il sito deve consentire le richieste dall'origine della pagina; le restrizioni del browser sulle richieste cross-origin possono richiedere una configurazione del server.
- L'integrazione con Polylang serve a collegare le traduzioni; la richiesta di collegamento può non riuscire e richiedere un intervento manuale.
- La lingua originale è attualmente considerata inglese. Le lingue di destinazione sono definite nell'interfaccia.
- La traduzione viene eseguita esternamente. Controlla contenuto tradotto e HTML prima della pubblicazione.
- Il titolo e la descrizione SEO, se disponibili, sono inclusi nel JSON esportato, ma non vengono inviati durante l'importazione della traduzione.
- L'interfaccia è attualmente in spagnolo. Le credenziali vengono inserite durante l'utilizzo: non aggiungerle ai file sorgente e non inserirle nei commit Git.

### Tecnologie

HTML, CSS, JavaScript, WordPress REST API e Polylang.
