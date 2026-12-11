import {
    Bar,
    BarChart,
    Cell,
    ReferenceArea,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
  } from "recharts"

// ---- { 21 } ----

export default function AqiChart({ data, window }) {

    // const startLabel = window?.rows[0]?.time.slice(11, 16)
    // const endLabel = window?.rows.at(-1)?.time.slice(11, 16)

    // const showHighlight =
    //     window !== null &&
    //     data.some(item => item.label === startLabel) &&
    //     data.some(item => item.label === endLabel)


    const firstWindowRow = window?.rows[0]
    const lastWindowRow = window?.rows.at(-1)

    const startLabel = firstWindowRow?.time.slice(11, 16)
    const endLabel = lastWindowRow?.time.slice(11, 16)

    const showHighlight =
        window !== null &&
        firstWindowRow !== undefined &&
        lastWindowRow !== undefined &&
        data.some(item => item.time === firstWindowRow.time) &&
        data.some(item => item.time === lastWindowRow.time)


        return (
            <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data}>
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip />
            
                    {showHighlight && (
                    <ReferenceArea
                        x1={startLabel}
                        x2={endLabel}
                        fill="#90caf9"
                        fillOpacity={0.3}
                    />
                    )}
            
                    <Bar dataKey="aqi">
                    {data.map(item => (
                        <Cell key={item.time} fill={item.color} />
                    ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
          )

}

