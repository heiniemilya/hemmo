export const getSuggestedTask = async () => {
  try {
    // Hae random aktiviteetti BoredAPI:sta
    const activityRes = await fetch('https://www.boredapi.com/api/activity?type=busywork');
    const activityData = await activityRes.json();
    const englishText = activityData.activity;
    console.log('Bored API palautti:', englishText);

    // Käännä aktiviteetti englannista suomeksi MyMemory API:lla
    const translateUrl = `https://api.mymemory.translated.net/get?q=${englishText}&langpair=en|fi`;
    const translateRes = await fetch(translateUrl);
    const translateData = await translateRes.json();
    const finnishText = translateData.responseData.translatedText;
    console.log('Käännös API palautti:', finnishText);

    return finnishText || englishText;
  } catch (error) {
    console.log('API-virhe:', error);
    return 'Etsi parittomille sukille parit';
  }
};