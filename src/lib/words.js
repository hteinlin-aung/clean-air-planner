//This is like a little label maker. It doesn’t fetch the forecast or decide which time is best.
//It takes a date or a chosen window and makes it easier for a person to read.
//So words.js is the project’s presentation helper: 
// it takes the result from bestWindow and makes it ready to show in the app’s “Best time” message.
export function dayLabel(time, now){

    const timeDate = new Date(`${time.slice(0, 10)}T00:00:00Z`)
    const nowDate = new Date(`${now.slice(0, 10)}T00:00:00Z`)

    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    const dayDifference = (timeDate.getTime() - nowDate.getTime()) / millisecondsPerDay

    if(dayDifference === 0) return "Today";
    if(dayDifference === 1) return "Tomorrow";

    const parts = new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC"
    }).formatToParts(timeDate);

    // const dateParts = Object.entries(parts).map(part => [part.type, part.value])

    const pairs = parts.map(part => [part.type, part.value])
    const dateParts = Object.fromEntries(pairs)

    return `${dateParts.weekday} ${dateParts.day} ${dateParts.month}`
}


//A window is the block of good hours chosen by bestWindow
//describeWindow takes that window and turns it into a friendly sentence -> Tomorrow 05:00–07:00

export function describeWindow(window, now){
    if(window === null){
        return "No good time in the next 3 days"
    }

    const label = dayLabel(window.start, now);
    const startTime = window.start.slice(11, 16);
    const endTime = window.end.slice(11, 16);

    return `${label} ${startTime}–${endTime}`;
}



/*
API forecast
   ↓
rows.js combines the hourly air and weather information
   ↓
score.js scores each hour
   ↓
window.js chooses the best block of hours
   ↓
words.js gives that chosen block a friendly label
   ↓
the app shows the label to the user
*/