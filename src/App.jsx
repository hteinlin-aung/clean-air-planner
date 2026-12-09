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

export default function App(){

    const[cityId, setCityId] = useState("bangkok");
    const[hours, setHours] = useState(2);

    const selectedCity = cities.find(city => city.id === cityId);

    const forecast = useForecast(selectedCity);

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


                <Typography sx={{ mt: 2 }}>
                    {selectedCity.name} · {hours} {hours === 1 ? "hour" : "hours"}
                </Typography>

                
                {forecast.status === "loading" && <CircularProgress />}

                {forecast.status === "error" && (
                <Alert severity="error">{forecast.error}</Alert>
                )}

                {forecast.status === "ready" && (
                <Typography>{forecast.rows.length} hours loaded</Typography>
                )}

            </Container>

            <Footer />
        </>
    )
}

//////Each condition && <Something /> means: “If this condition is true, show this element.”
