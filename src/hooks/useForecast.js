import { useEffect, useState } from "react"
import { getForecast } from "../lib/api.js"


// ----{ 16 }----
export function useForecast(city){

    const [forecast, setForecast] = useState({
        cityId: null,
        rows: [],
        error: null
    })

    useEffect(() => {
        let ignore = false;

        getForecast(city)
            .then(rows => {
                if(!ignore) {
                    setForecast({
                        cityId: city.id,
                        rows,
                        error: null
                    })
                }
            })
            .catch(error => {
                if(!ignore) {
                    setForecast({
                        cityId: city.id,
                        rows: [],
                        error: error.message
                    })
                }
            })

            return () => {
                ignore = true;
            }
    }, [city])

    if(forecast.cityId !== city.id) return { status: "loading", rows: [], error: null}
    
    if(forecast.error !== null) return { status: "error", rows: [], error: forecast.error };

    return { status: "ready", rows: forecast.rows, error: null }
}
