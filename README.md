# Hemmo

Mobiilisovellus kotitalouden askareiden aikatauluttamiseen, hallintaan ja seuraamiseen. Sovellus auttaa pitämään kodin tehtävät järjestyksessä toistuvuusvälien ja ajastettujen muistutusten avulla.

## Live-demo
Sovellus on testattavissa osoitteessa: https://hemmo-eta.vercel.app/

## Keskeiset ominaisuudet

- **Tehtävien hallinta:** Luo, muokkaa ja ajasta kertaluontoisia tai toistuvia kotitöitä kategorioittain.
- **Älykäs listaus ja muistutukset:** Tehtävät ryhmittyvät automaattisesti eräpäivän ja tilan mukaan, ja sovellus lähettää paikallisia muistutuksia erääntyvistä askareista.
- **Kotityöideat:** Hae satunnaisia, automaattisesti suomennettuja tehtäväehdotuksia yhdellä napautuksella, kun tekeminen loppuu kesken.
- **Kotitalousnäkymä (UI-esikatselu):** Näkymä kotitalouden tiedoille, kutsuavaimelle ja jäsenten pistetilastoille (taustatoiminnallisuus kehitteillä).

## Teknologiat ja arkkitehtuuri

- **Sovelluskehys:** React Native, Expo & TypeScript
- **Navigointi:** Expo Router
- **Taustapalvelut ja tietokanta:** Firebase Realtime Database
- **Rajapinnat:** Bored API (tehtäväideat) ja MyMemory API (automaattinen suomennos)
- **Laitteen ominaisuudet:** Expo Notifications (ajastetut muistutukset) ja Expo Haptics (haptinen palaute)
- **Julkaisu:** Vercel
