import { cities } from "./cities.js"

const DEFAULT_PREFS = {cityId: "bangkok", hours: 2};
const VALID_HOURS = [1, 2, 3];

export function loadPrefs(storage) {

    try{
        const text = storage.getItem("cap:prefs");

        if(text === null) return {...DEFAULT_PREFS};

        const saved = JSON.parse(text);

        const cityId = cities.some(city => city.id === saved?.cityId)
            ? saved.cityId
            : DEFAULT_PREFS.cityId;

        const hours = VALID_HOURS.includes(saved?.hours)
            ? saved.hours
            : DEFAULT_PREFS.hours;

        return {cityId, hours};

    } catch {
        return {...DEFAULT_PREFS};
    }

}

export function savePrefs(storage, prefs) {
    try{
        storage.setItem("cap:prefs", JSON.stringify(prefs));
        return true;
    } catch {
        return false;
    }
}
