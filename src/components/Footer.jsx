import { Box, Link, Typography } from "@mui/material"

export default function Footer() {
    return(
        <Box component="footer" sx={{ mt: 4, py: 2, textAlign: "center" }}>
            <Typography variant="body2">
                Air quality and weather data by{" "}
                <Link href="https://open-meteo.com/">Open-Meteo.com</Link>
            </Typography>

            <Typography variant="body2">
                This is a forecast, not health advice.
            </Typography>
        </Box>
    )
}