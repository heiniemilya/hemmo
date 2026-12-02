## Käytetyt teknologiat

Sovellus on toteutettu **React Native**- ja **Expo**-alustoilla käyttäen **TypeScriptiä**.

**Tiedonhallinta ja taustapalvelut**
* **Firebase:** Tehtävien tallennus sekä hallinta.
* **REST API -rajapinnat (`fetch`):** Satunnaisten kotityöideoiden haku **Bored API** -rajapinnasta ja automaattinen suomennos **MyMemory**-käännösrajapinnan kautta.

**Käyttöliittymä ja navigointi**
* **Expo Router:** Sovelluksen näkymien ja reitityksen hallinta.
* **@expo/vector-icons:** Käyttöliittymän ikonit ja kuvakkeet.
* **SectionList:** Tehtävien ryhmittely ja listaus tilan sekä eräpäivän mukaan.
* **Expo Linear Gradient:** Hienovarainen liukuväri navigointipalkeissa.
* **@react-native-community/datetimepicker:** Päivämäärän valitsin tehtävien aikatauluttamiseen.

**Laitteen ominaisuudet**
* **Expo Notifications:** Paikalliset ajastetut muistutukset erääntyvistä tehtävistä.
* **Expo Haptics:** Värinäpalaute käyttäjän toiminnoille.
