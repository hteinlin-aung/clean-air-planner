import { useState } from "react"
import {
    Alert,
    CircularProgress,
    Container,
    CssBaseline,
    Typography
  } from "@mui/material"
import Header from "./components/Header.jsx"
import Footer from "./components/Footer.jsx"
import { cities } from "./lib/cities.js"
import Controls from "./components/Controls.jsx"
import { useForecast } from "./hooks/useForecast.js"
import BestTimeCard from "./components/BestTimeCard.jsx"
import { nowHour } from "./lib/time.js"
import { bestWindow } from "./lib/window.js"
import { chartData } from "./lib/chart.js"
import AqiChart from "./components/AqiChart.jsx"
import CompareTable from "./components/CompareTable.jsx"


export default function App(){

    const[cityId, setCityId] = useState("bangkok");
    const[hours, setHours] = useState(2);

    const selectedCity = cities.find(city => city.id === cityId);
    const forecast = useForecast(selectedCity);

    const now = nowHour(selectedCity.timezone)
    const best = forecast.status === "ready"
        ? bestWindow(forecast.rows, { hours, from: now })
        : null

    const data = forecast.status === "ready"
        ? chartData(forecast.rows, now)
        : []

    return(
        <>
            <CssBaseline />
            <Header />

            <Container maxWidth="md" sx={{py: 4}}>

                <Controls
                    cityId={cityId}
                    onCityChange={setCityId}
                    hours={hours}
                    onHoursChange={setHours}
                />

                <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
                    Best time in {selectedCity.name} · {hours} {hours === 1 ? "hour" : "hours"}
                </Typography>

                {forecast.status === "loading" && <CircularProgress />}

                {forecast.status === "error" && (
                    <Alert severity="error">{forecast.error}</Alert>
                )}

                {forecast.status === "ready" && forecast.fromCache && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                    You are offline. Showing the forecast saved {forecast.ageMinutes} minutes ago.
                </Alert>
                )}

                {forecast.status === "ready" && (
                <>
                    <BestTimeCard window={best} now={now} />
                    <AqiChart data={data} window={best} />
                </>
                )}

                <CompareTable hours={hours} />

            </Container>

            <Footer />
        </>
    )
}

//////Each condition && <Something /> means: “If this condition is true, show this element.”
