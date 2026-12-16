import { useEffect, useState } from "react"
import { Alert, Chip, CircularProgress, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow } from "@mui/material"
import { cities } from "../lib/cities.js"
import { nowHour } from "../lib/time.js"
import { bestWindow } from "../lib/window.js"
import { describeWindow } from "../lib/words.js"
import { summarizeWindow } from "../lib/summary.js"
import { aqiCategory } from "../lib/aqi.js"
import { getForecastWithCache } from "../lib/cache.js"

// ---- { 22 } ----

export default function CompareTable({ hours }) {
    const [state, setState] = useState({
        status: "loading",
        results: [],
        error: null
      })

    useEffect(() => {
        let ignore = false

    Promise.all(
        cities.map(city => getForecastWithCache(city, localStorage))
        )
        .then(allRows => {
            if (ignore) {
            return
            }
    
    const results = cities.map((city, index) => ({
        city,
        rows: allRows[index].rows,
        now: nowHour(city.timezone)
    }))
    
    setState({
        status: "ready",
        results,
        error: null
        })
    })
    .catch(error => {
        if (!ignore) {
            setState({
            status: "error",
            results: [],
            error: error.message
            })
        }
    })

    return () => {
        ignore = true
        }
    }, [])
    
    if (state.status === "loading") {
        return <CircularProgress />
    }
    
    if (state.status === "error") {
        return <Alert severity="error">{state.error}</Alert>
    }
      
    const displayRows = state.results.map(({ city, rows, now }) => {
        const window = bestWindow(rows, { hours, from: now })
        const summary = summarizeWindow(window)
        const category = aqiCategory(summary?.worstAqi ?? null)
    
        return { city, now, window, category }
    })

    return (
        <TableContainer component={Paper} sx={{ mt: 3 }}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>City</TableCell>
                        <TableCell>Best time</TableCell>
                        <TableCell>Score</TableCell>
                        <TableCell>Air</TableCell>
                    </TableRow>
                </TableHead>
    
            <TableBody>
                {displayRows.map(({ city, now, window, category }) => (
                    <TableRow key={city.id}>
                    <TableCell>{city.name}</TableCell>
                    <TableCell>{describeWindow(window, now)}</TableCell>
                    <TableCell>{window ? window.score : "—"}</TableCell>
                    <TableCell>
                            {window ? (
                                <Chip
                                    size="small"
                                    label={category.label}
                                    sx={{
                                        bgcolor: category.color,
                                        color: category.level <= 2 ? "black" : "white"
                                    }}
                                />
                            ) : (
                                "—"
                            )}
                        </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
        </TableContainer>
      )

    

}