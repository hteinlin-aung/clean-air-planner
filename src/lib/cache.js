import { getForecast } from "./api.js"

export function cacheKey(cityId) {
    return `cap:forecast:${cityId}`
}

export function saveForecast(storage, cityId, rows, savedAt) {
    try{

        const value = JSON.stringify({rows, savedAt});
        storage.setItem(cacheKey(cityId), value)
        return true;

    } catch {
        return false;
    }
}

export function loadForecast(storage, cityId) {
    try {
        const value = storage.getItem(cacheKey(cityId));
        if( value === null){
            return null;
        }

        const data = JSON.parse(value);
        if (!Array.isArray(data?.rows) || typeof data?.savedAt !== "number") {
            return null
          }
        
        return data;

    } catch {
        return null;
    }
}

export function ageInMinutes(savedAt, now) {
    return Math.floor((now - savedAt) / (60 * 1000));
}

export async function getForecastWithCache(
    city,
    storage,
    { fetchFn = fetch, now = Date.now(), maxAgeMinutes = 720 } = {}
) {

    try{
        const rows = await getForecast(city, fetchFn);
        saveForecast(storage, city.id, rows, now)
        return {
            rows,
            fromCache: false,
            ageMinutes: 0
          }

    } catch (error) {

        const saved = loadForecast(storage, city.id);
        if (saved !== null) {
            const ageMinutes = ageInMinutes(saved.savedAt, now);

            if (ageMinutes <= maxAgeMinutes) {
                return {
                  rows: saved.rows,
                  fromCache: true,
                  ageMinutes
                }
              }
        }

        throw error; 
    }

}