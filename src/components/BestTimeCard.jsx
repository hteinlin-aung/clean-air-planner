import { Card, CardContent, Chip, Typography } from "@mui/material"
import { aqiCategory } from "../lib/aqi.js"
import { summarizeWindow } from "../lib/summary.js"
import { describeWindow } from "../lib/words.js"


// ----{ 19 }----
export default function BestTimeCard({window, now, hours}){

    if(window === null){
        return(
            <Card>
                <CardContent>
                    <Typography>{describeWindow(null, now)}</Typography>
                </CardContent>
            </Card>
        )
    }

    const summary = summarizeWindow(window);
    const category = aqiCategory(summary.worstAqi);

    return(
        <Card>
            <CardContent>
                <Typography variant="h5">
                    {describeWindow(window, now)}
                </Typography>

                <Chip
                    label={category.label}
                    sx={{
                    mt: 1,
                    bgcolor: category.color,
                    color: category.level <= 2 ? "black" : "white"
                    }}
                />

                <Typography sx={{ mt: 1 }}>
                rain up to {summary.maxRain}% · feels up to {summary.maxFeelsLike}°C · score {window.score}
                </Typography>

            </CardContent>
        </Card>
    )
}
