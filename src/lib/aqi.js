// ============================================================
//  aqi.js — Task 7
// ============================================================

// ---{ 5 }---
// aqiCategory(aqi) -> { level, label, color }
//   The table is in SPEC.md, section 5.
//   aqiCategory(66)   -> { level: 2, label: "Moderate", color: "#ffff00" }
//   aqiCategory(null) -> { level: 0, label: "No data",  color: "#9e9e9e" }
//   Careful at the borders: 50 is Good, 51 is Moderate.
export function aqiCategory(aqi) {

    if(aqi === null){
        return {level: 0, label: "No data", color: "#9e9e9e"}
    }

    if(aqi <= 50){
        return {level: 1, label: "Good", color: "#00e400"}
    }
    if(aqi >= 51 && aqi <= 100){
        return {level: 2, label: "Moderate", color: "#ffff00"}
    }
    if(aqi >= 101 && aqi <= 150){
        return {level: 3, label: "Unhealthy for Sensitive Groups", color: "#ff7e00"}
    }
    if(aqi >= 151 && aqi <= 200){
        return {level: 4, label: "Unhealthy", color: "#ff0000"}
    }
    if(aqi >= 201 && aqi <= 300){
        return {level: 5, label: "Very Unhealthy", color: "#8f3f97"}
    }

    return {level: 6, label: "Hazardous", color: "#7e0023"}
} 
