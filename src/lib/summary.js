// ---- { 18 } ----
export function summarizeWindow(window){

    if(window === null) return null;
    
    const rows = window.rows;

    return{
        worstAqi: Math.max(...rows.map(row => row.aqi)),
        maxRain: Math.max(...rows.map(row => row.rain)),
        maxFeelsLike: Math.max(...rows.map(row => row.feelsLike))
    }

}