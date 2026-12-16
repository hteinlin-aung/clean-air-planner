import { useEffect, useState } from "react"
import { getForecastWithCache } from "../lib/cache.js"

//  --- { 16 + task 21c } ---
export function useForecast(city) {
  const [forecast, setForecast] = useState({
    cityId: null,
    rows: [],
    error: null,
    fromCache: false,
    ageMinutes: null
  })

  useEffect(() => {
    let ignore = false

    getForecastWithCache(city, localStorage)
      .then(({ rows, fromCache, ageMinutes }) => {
        if (!ignore) {
          setForecast({
            cityId: city.id,
            rows,
            error: null,
            fromCache,
            ageMinutes
          })
        }
      })
      .catch(error => {
        if (!ignore) {
          setForecast({
            cityId: city.id,
            rows: [],
            error: error.message,
            fromCache: false,
            ageMinutes: null
          })
        }
      })

    return () => {
      ignore = true
    }
  }, [city])

  if (forecast.cityId !== city.id) {
    return {
      status: "loading",
      rows: [],
      error: null,
      fromCache: false,
      ageMinutes: null
    }
  }

  if (forecast.error !== null) {
    return {
      status: "error",
      rows: [],
      error: forecast.error,
      fromCache: false,
      ageMinutes: null
    }
  }

  return {
    status: "ready",
    rows: forecast.rows,
    error: null,
    fromCache: forecast.fromCache,
    ageMinutes: forecast.ageMinutes
  }
}