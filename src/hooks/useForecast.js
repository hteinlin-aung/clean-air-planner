import { useEffect, useState } from "react"
import { getForecast } from "../lib/api.js"


// ----{ 16 }----
export function useForecast(city){

    const [forecast, setForecast] = useState({
        status: "loading",
        rows: [],
        error: null
    })

    useEffect(() => {
        let ignore = false;

        setForecast({
            status: "loading",
            rows: [],
            error: null
        })

        getForecast(city)
            .then(rows => {
                if(!ignore) {
                    setForecast({
                        status: "ready",
                        rows,
                        error: null
                    })
                }
            })
            .catch(error => {
                if(!ignore) {
                    setForecast({
                        status: "error",
                        rows: [],
                        error: error.message
                    })
                }
            })

            return () => {
                ignore = true;
            }
    }, [city.id])

    return forecast;
}
