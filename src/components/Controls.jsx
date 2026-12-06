import {
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    ToggleButton,
    ToggleButtonGroup
  } from "@mui/material"
  import { cities } from "../lib/cities.js"

export default function Controls({cityId, onCityChange, hours, onHoursChange}) {

    return(
        <Stack direction="row" spacing={2} alignItems="center">
        <FormControl sx={{ minWidth: 180 }}>
            <InputLabel id="city-select-label">City</InputLabel>
    
            <Select
                labelId="city-select-label"
                id="city-select"
                value={cityId}
                label="City"
                onChange={event => onCityChange(event.target.value)}
            >
                {cities.map(city => (
                <MenuItem key={city.id} value={city.id}>
                    {city.name}
                </MenuItem>
                ))}
            </Select>
        </FormControl>
  
        <ToggleButtonGroup
            value={hours}
            exclusive
            aria-label="How many hours"
            onChange={(event, newValue) => {
                if (newValue !== null) {
                onHoursChange(newValue)
                }
            }}
        >
            <ToggleButton value={1}>1 hour</ToggleButton>
            <ToggleButton value={2}>2 hours</ToggleButton>
            <ToggleButton value={3}>3 hours</ToggleButton>
        </ToggleButtonGroup>
      </Stack>
    )

}